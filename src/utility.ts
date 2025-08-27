import {
  uploadNameSpanDrive,
  uploadNameSpanLocal,
  syncNameSpan,
} from "./dom.js";
import { onGooglePickerAuth, onGooglePickerPicked } from "./events.js";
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
  uploadName: string,
  isLocal: boolean,
) {
  progressFillDiv.style.width = `${percentage}%`;
  if (uploadName.length < 44) {
    if (isLocal) {
      uploadNameSpanLocal.textContent = `${uploadName}`;
    } else {
      uploadNameSpanDrive.textContent = `${uploadName}`;
      syncNameSpan.textContent = `${uploadName}`;
    }
  } else {
    uploadName = uploadName.substring(0, 44);
    if (isLocal) {
      uploadNameSpanLocal.textContent = `${uploadName}...`;
    } else {
      uploadNameSpanDrive.textContent = `${uploadName}...`;
      syncNameSpan.textContent = `${uploadName}`;
    }
  }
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

export async function getFileHash(
  file: File | Blob,
  byteCount = file.size,
): Promise<string> {
  const slice = file.slice(0, byteCount);
  const buffer = await slice.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function getTextHash(
  text: string,
  charCount = text.length,
): Promise<string> {
  // Change char count for performance
  const partial = text.slice(0, charCount);
  const encoder = new TextEncoder();
  const data = encoder.encode(partial);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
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

export function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .replace(/\u00A0/g, " ")
    .replace(/\u200B/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .trim()
    .toLowerCase();
}
export async function createPickerElement(
  isShared: boolean,
  requestAccessToken: string,
) {
  const drivePicker = document.createElement("drive-picker");
  const docsView = document.createElement("drive-picker-docs-view");
  docsView.setAttribute("include-folders", "true");
  docsView.setAttribute("select-folder-enabled", "true");
  if (isShared) {
    docsView.setAttribute("enable-drives", "true");
  }

  drivePicker.addEventListener("picker:authenticated", onGooglePickerAuth);
  drivePicker.addEventListener("picker:picked", onGooglePickerPicked);
  drivePicker.setAttribute("oauth-token", requestAccessToken);

  drivePicker.appendChild(docsView);
  document.body.appendChild(drivePicker);
}

export function getFolderPath(file: INode): string {
  const parts = file.id.split("/");

  parts.pop();
  return parts.join("/");
}

export async function hideButtons(
  buttons: HTMLElement[],
  task: () => Promise<void>,
) {
  buttons.forEach((btn) => (btn.style.visibility = "hidden"));
  try {
    await task();
  } finally {
    buttons.forEach((btn) => (btn.style.visibility = "visible"));
  }
}
