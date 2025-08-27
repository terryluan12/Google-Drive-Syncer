import { INode } from "./types.js";

import {
  compareButton,
  sharedDriveButton,
  personalDriveButton,
  pickerProgressDiv,
  pickerProgressFillDiv,
  progressBarDiv,
  progressFillDiv
} from "./dom.js";
import { getTextHash, normalizeText, updateProgress } from "./utility.js";
import { cancelUpload } from "./events.js";

let gapiInited = false;
let gisInited = false;
let tokenClient: google.accounts.oauth2.TokenClient | null = null;

export function gapiLoad() {
  gapi.load("client", () => {
    gapi.client.init({}).then(function () {
      gapi.client.load(
        "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest",
      );
      gapiInited = true;
      checkBeforeStart();
    });
    console.log("GAPI loaded and Drive ready");
  });
}

export function gisInit() {
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id:
      "890105891214-ge58npufu2gj6rnenl47nf8rkd39m013.apps.googleusercontent.com",
    scope: "https://www.googleapis.com/auth/drive",
    callback: () => {},
  });
  gisInited = true;
  checkBeforeStart();
}

function checkBeforeStart() {
  if (gapiInited && gisInited) {
    // Start only when both gapi and gis are initialized.
    sharedDriveButton.style.visibility = "visible";
    personalDriveButton.style.visibility = "visible";
    compareButton.style.visibility = "visible";
  }
}

// Navigate through drive folder and retrieve all folders/files + descendants
export async function getAllFilesInDriveFolder(
  token: string,
  parentFolderId: string,
  sharedId: string | null,
  resultArray: INode[],
) {
  let res;

  if (sharedId) {
    res = await gapi.client.drive.files.list({
      fields: "files(id, name, mimeType, parents, size)",
      corpora: "drive",
      driveId: sharedId,
      q: `'${parentFolderId}' in parents`,
      includeItemsFromAllDrives: true,
      supportsAllDrives: true,
    });
  } else {
    res = await gapi.client.drive.files.list({
      fields: "files(id, name, mimeType, parents, size)",
      q: `'${parentFolderId}' in parents`,
    });
  }

  if (!res.result.files) {
    return [];
  }
  for (const file of res.result.files) {
    if (cancelUpload) {
      break;
    }
    const file_id = file.id as string;
    const file_name = file.name as string;
    const file_type = file.mimeType as string;
    let file_hash: any = "None";

    sharedDriveButton.style.visibility = "hidden";
    personalDriveButton.style.visibility = "hidden";
    pickerProgressDiv.style.display = "block";

    // Hash all files that are not native to google or PDFs
    if (!file_type.startsWith("application/vnd.google-apps.")) {
      const downloadResponse = await gapi.client.drive.files.get({
        fileId: file_id,
        alt: "media",
      });
      if (file_type !== "application/pdf") {
        const rawText = normalizeText(downloadResponse.body);
        file_hash = await getTextHash(rawText);
        console.log(`Drive hash for ${file_name} is: ${file_hash}`);
      }
    }
    const totalFiles = res.result.files.length;
    const index = res.result.files.indexOf(file) + 1;
    const percentage = (index / totalFiles) * 100;

    updateProgress(pickerProgressFillDiv, percentage, file_name, false);

    if (file_type !== "application/vnd.google-apps.folder") {
      const file_size = Number(file.size);
      resultArray.push(INode(file_id, file_name, file_size, file_type, file_hash, ""));
    } else {
      await getAllFilesInDriveFolder(token, file_id, sharedId, resultArray);
    }
  }
}

export async function getSharedId(folder_id: string) {
  return gapi.client.drive.files
    .get({
      fileId: folder_id,
      supportsAllDrives: true,
      fields: "id,name,driveId",
    })
    .then((response) => {
      return response.result.driveId || null;
    })
    .catch((reason) => {
      console.error("Error", reason.body);
      throw Error(
        `Something went wrong trying to fetch Shared ID: Error ${reason.status}`,
      );
    });
}

export async function getRequestToken(): Promise<string> {
  if (!tokenClient) {
    throw Error("Token Client not initialized");
  }

  const existingToken = gapi.client.getToken();
  if (existingToken && existingToken.access_token) {
    return existingToken.access_token;
  }

  return new Promise((resolve, reject) => {
    (tokenClient as any).callback = (
      response: google.accounts.oauth2.TokenResponse,
    ) => {
      if (response.error) {
        console.error(`Authentication failed: ${response.error}`);
        reject(response);
        return;
      }
      console.log(
        `gapi.client access token is ${JSON.stringify(gapi.client.getToken())}`,
      );
      resolve(response.access_token);
    };
    tokenClient!.requestAccessToken({ prompt: "consent" });
  });
}

async function getDriveFolder(folderName: string, parentId?: string): Promise<string> {
  const safeName = folderName.replace(/'/g, "\\'");

  const qParts = [
    `name = '${safeName}'`,
    `mimeType = 'application/vnd.google-apps.folder'`,
    parentId ? `'${parentId}' in parents` : undefined,
  ].filter(Boolean);

  const res = await gapi.client.drive.files.list({
    q: qParts.join(" and "),
    fields: "files(id, name)",
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
    orderBy: "createdTime desc",
  });

  const existingFolders = res.result.files;
  if (existingFolders && existingFolders.length > 0) {
    return existingFolders[0].id!;
  }

  const folderMetadata = {
    name: folderName,
    mimeType: "application/vnd.google-apps.folder",
    parents: parentId ? [parentId] : [],
  };

  const createRes = await gapi.client.drive.files.create({
    resource: folderMetadata,
    fields: "id",
    supportsAllDrives: true,
  });

  return createRes.result.id!;
}


export async function getDriveFolderPath(folderPath: string, rootDriveFolderId: string): Promise<string> {
  const parts = folderPath.split("/").filter(Boolean);
  let currentParentId = rootDriveFolderId;

  for (const part of parts) {
    currentParentId = await getDriveFolder(part, currentParentId);
  }

  return currentParentId;
}

export async function uploadFilesToDrive(files: INode[]) {
  const totalFiles = files.length
  for (const file of files) {

    progressBarDiv.style.display = "block";
    const index = files.indexOf(file);
    const percentage = (index / totalFiles) * 100;


    updateProgress(progressFillDiv, percentage, file.name, false);
    await uploadFileToDrive(file);
  }
}

async function uploadFileToDrive(file: INode) { // Try to add more conversions when we get the chance
  const convertMap: Record<string, string> = {
    ".docx": "application/vnd.google-apps.document",
    ".pptx": "application/vnd.google-apps.presentation",
    ".xlsx": "application/vnd.google-apps.spreadsheet",
    ".csv": "application/vnd.google-apps.spreadsheet",
  };

  const ext = Object.keys(convertMap).find(ext =>
    file.name.toLowerCase().endsWith(ext)
  );

  const convertMimeType = ext ? convertMap[ext] : null;

  const metadata: any = {
    name: file.name,
    parents: [file.parentId],
    ...(convertMimeType && { mimeType: convertMimeType }),
  };

  const form = new FormData();
  form.append(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json" })
  );

  if (file.fileContent) {
    form.append("file", file.fileContent);
  } else {
    console.warn("No fileContent to upload for", file.name);
    return;
  }

  const accessToken = gapi.auth.getToken().access_token;
  const url = `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  const response = await res.json();
  console.log("Uploaded:", response);
  return response;
}



