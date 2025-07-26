import { FolderStructure } from "./types";

async function initGAPI() {
  if (!gapi.client?.drive) {
    await new Promise((resolve) => {
      gapi.load("client", resolve);
    });

    await gapi.client.init({
      discoveryDocs: [
        "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest",
      ],
    });
    console.log("GAPI loaded and Drive ready");
  }
}

export async function getDescendantStructure(
  token: string,
  parentFolderId: string,
  sharedId: string,
): Promise<FolderStructure> {
  const folder_structure: FolderStructure = {};
  const res = await gapi.client.drive.files.list({
    fields: "files(id, name, mimeType, parents, driveId)",
    corpora: "drive",
    driveId: sharedId,
    q: `'${parentFolderId}' in parents`,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });
  for (const file of res.result.files) {
    const file_id = file.id as string;
    const file_name = file.name as string;
    if (file.mimeType === "application/vnd.google-apps.folder") {
      folder_structure[(file_id, file_name)] = await getDescendantStructure(
        token,
        file_id,
        sharedId,
      );
    } else {
      folder_structure[file_id] = file_name;
    }
  }
  return folder_structure;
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
    });
}

export async function getToken(): Promise<boolean> {
  return new Promise((resolve) => {
    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id:
        "193401091300-h7th1iqlf63qpj63irn6p4h3ie06c3cf.apps.googleusercontent.com",
      scope: "https://www.googleapis.com/auth/drive.readonly",
      callback: (response) => {
        if (response.error) {
          console.error(`Authentication failed: ${response.error}`);
          resolve(false);
          return;
        }
        console.log("Got drive.readonly token:", response.access_token);
        const driveAccessToken = response.access_token;

        // Pass token into Drive Picker so it uses the same one
        document
          .getElementById("gdrivePicker")
          .setAttribute("oauth-token", driveAccessToken);
        gapi.client.setToken({ access_token: driveAccessToken });
        resolve(true);
      },
    });

    // Request token (will prompt only once)
    return tokenClient.requestAccessToken({ prompt: "" });
  });
}

window.onload = initGAPI;
