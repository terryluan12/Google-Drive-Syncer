import { GoogleApis } from "googleapis";
export function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function showStatus(
  statusDiv: HTMLDivElement,
  message: string,
  type = "info"
) {
  statusDiv.style.display = "block";
  statusDiv.className = `status ${type}`;
  statusDiv.textContent = message;
}

export function updateProgress(
  progressFillDiv: HTMLDivElement,
  percentage: number
) {
  progressFillDiv.style.width = `${percentage}%`;
}

export function getRelativePath(fullPath: string) {
  const parts = fullPath.split("/");
  return parts.slice(1).join("/"); // Remove root folder name
}

export function updateCheckButtonState(
  checkButton: HTMLButtonElement,
  localFileStructure: any,
  googleFolders: any
) {
  const hasLocalFiles = localFileStructure.size > 0;
  const hasDriveFiles = googleFolders.length > 0;
  checkButton.disabled = !(hasLocalFiles && hasDriveFiles);
}


export async function getDescendants(parentFolderId: string) {
  if (gapi.client) {
    console.log("LOADEDDDDD");
  }
  const response = await gapi.client.drive.files.list({
    q: `'${parentFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder'`,
    fields: 'files(id, name, mimeType)',
  });
  console.log("DAAAA:", response.result.files)
  return response.result.files;
}


export async function loadClient(token: string) {
  return new Promise((resolve, reject) => { // For testing to see if api client loads
    gapi.load("client", async () => {
      try {
        await gapi.client.init({
          apiKey: 'API_KEY',
          clientId: 'CLIENT_ID',
          discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"],
          scope: "https://www.googleapis.com/auth/drive.metadata.readonly"
        });
        gapi.client.setToken({ access_token: token });
        console.log("Using token:", gapi.client.getToken());
        console.log("IT WOOORKED")
        resolve(true);
      } catch (error) {
        console.log("NOPE IT DIDN'T WORK")
        reject(error);
      }
    });
  });
}

