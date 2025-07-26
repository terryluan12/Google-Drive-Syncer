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
  type = "info",
) {
  statusDiv.style.display = "block";
  statusDiv.className = `status ${type}`;
  statusDiv.textContent = message;
}

export function updateProgress(
  progressFillDiv: HTMLDivElement,
  percentage: number,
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
  googleFolders: any,
) {
  const hasLocalFiles = localFileStructure.size > 0;
  const hasDriveFiles = googleFolders.length > 0;
  checkButton.disabled = !(hasLocalFiles && hasDriveFiles);
}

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

export async function getDescendants(token: string, parentFolderId: string) {
  console.log(`parentFolderId is ${parentFolderId}`);
  gapi.client.setToken({ access_token: token });
  const res = await gapi.client.drive.files.list({
    fields: "files(id, name, mimeType, parents, driveId)",
    corpora: "drive",
    parentFolderId: parent,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });
  console.log("Drive files:", res.result.files);
  return res.result.files;
}

export function getSharedId(folder_id: string) {
  gapi.client.drive.files
    .get({
      fileId: folder_id,
      supportsAllDrives: true,
      fields: "id,name,driveId",
    })
    .then((response) => {
      return response.result.driveId;
    });
}

initGAPI();
