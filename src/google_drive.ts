import { INode } from "./types.js";

import {
  compareButton,
  sharedDriveButton,
  personalDriveButton,
  pickerProgressDiv,
  pickerProgressFillDiv,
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
    scope: "https://www.googleapis.com/auth/drive.file",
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
      return [];
    }
    const file_id = file.id as string;
    const file_name = file.name as string;
    const file_type = file.mimeType as string;
    let file_hash: any = "None";

    sharedDriveButton.style.visibility = "hidden";
    personalDriveButton.style.visibility = "hidden";
    pickerProgressDiv.style.display = "block";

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
      resultArray.push(
        INode(file_id, file_name, file_size, file_type, file_hash),
      );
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
      if (!response.result.driveId) {
        return null;
      } else {
        return response.result.driveId;
      }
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

export async function uploadFilesToDrive(files: INode[]) {
  for (const file of files) {
    uploadFileToDrive(file);
  }
}

async function uploadFileToDrive(file: INode) {}
