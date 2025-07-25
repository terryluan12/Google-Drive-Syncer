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


// export async function getDescendants(parentFolderId: string) {
//   if (gapi.client) {
//     console.log("LOADEDDDDD");
//   }
//   const response = await gapi.client.drive.files.list({
//     q: `'${parentFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder'`,
//     fields: 'files(id, name, mimeType)',
//   });
//   console.log("DAAAA:", response.result.files)
//   return response.result.files;
// }

export async function getDescendants(token: string, parentFolderId: string) {
  if (!gapi.client.drive) {
    await new Promise((resolve) => {
      gapi.load("client", resolve);
    });

    await gapi.client.init({
      discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"],
    });
    console.log("GAPI loaded and Drive ready");
  }
  gapi.client.setToken({ access_token: token });
  const res = await gapi.client.drive.files.list({
    pageSize: 10,
    fields: "files(id, name, mimeType, parents, driveId)",
    corpora: "drive",
    driveId: "DRIVE_ID",
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });
  console.log("Drive files:", res.result.files);
  return res.result.files;
}