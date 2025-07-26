import type { FolderStructure } from "./types";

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
