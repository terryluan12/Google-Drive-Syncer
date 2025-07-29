import { INode } from "./types.js";

let gapiInited = false;
let gisInited = false;
let tokenClient: google.accounts.oauth2.TokenClient | null = null;

// Initialization functions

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
    client_id: "CLIENT_ID",
    scope: "https://www.googleapis.com/auth/drive.file",
    callback: (response) => {
      if (response.error) {
        console.error(`Authentication failed: ${response.error}`);
        return;
      }
      console.log("Got drive.readonly token:", response.access_token);
      console.log(
        `gapi.client access token is ${JSON.stringify(gapi.client.getToken())}`,
      );
      const driveAccessToken = response.access_token;

      // TODO: Possibly remove component
      // Pass token into Drive Picker so it uses the same one
      document
        .getElementById("sharedDrivePicker")!
        .setAttribute("oauth-token", driveAccessToken);

      document
        .getElementById("personalDrivePicker")!
        .setAttribute("oauth-token", driveAccessToken);
    },
  });
  gisInited = true;
  checkBeforeStart();
}

function checkBeforeStart() {
  if (gapiInited && gisInited) {
    // Start only when both gapi and gis are initialized.
    document.getElementById("sharedDriveButton")!.style.visibility = "visible";
    document.getElementById("personalDriveButton")!.style.visibility =
      "visible";
    document!.getElementById("check")!.style.visibility = "visible";
  }
}

//

export async function getAllFilesInDriveFolder(
  token: string,
  parentFolderId: string,
  sharedId: string,
  resultArray: INode[],
) {
  const res = await gapi.client.drive.files.list({
    fields: "files(id, name, mimeType, parents, driveId, size)",
    corpora: "drive",
    driveId: sharedId,
    q: `'${parentFolderId}' in parents`,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });
  if (!res.result.files) {
    return [];
  }
  for (const file of res.result.files) {
    const file_id = file.id as string;
    const file_name = file.name as string;
    const file_type = file.mimeType as string;
    if (file.mimeType !== "application/vnd.google-apps.folder") {
      const file_size = Number(file.size);
      resultArray.push(INode(file_id, file_name, file_size, file_type));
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
      return response.result.driveId;
    })
    .catch((reason) => {
      console.log(`Shared ID not available: ${reason}`);
    });
}

export async function requestToken() {
  if (!tokenClient) {
    console.error("Token Client not initialized");
    return;
  }
  if (gapi.client.getToken() === null) {
    tokenClient.requestAccessToken({ prompt: "consent" });
  } else {
    tokenClient.requestAccessToken({ prompt: "consent" });
  }
}

export async function uploadFilesToDrive(files: INode[]) {
  for (const file of files) {
    uploadFileToDrive(file);
  }
}

async function uploadFileToDrive(file: INode) {}
