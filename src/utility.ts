import { INode } from "./types.js";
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

export function getFileName(fullPath: string): string {
  const parts = fullPath.split("/");
  if (parts.length === 0) {
    throw Error("Error getFileName: parts array empty");
  }
  return parts.at(-1) as string;
}

export function updateCompareButtonState(
  checkButton: HTMLButtonElement,
  localFileStructure: INode[],
  googleFolders: INode[],
) {
  const hasLocalFiles = localFileStructure.length > 0;
  const hasDriveFiles = googleFolders.length > 0;
  checkButton.disabled = !(hasLocalFiles && hasDriveFiles);
}
