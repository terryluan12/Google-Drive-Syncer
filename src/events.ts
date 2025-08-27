import {
  localPicker,
  compareButton,
  syncButton,
  localStatusDiv,
  localFilesDiv,
  driveStatusDiv,
  driveFilesDiv,
  progressBarDiv,
  comparisonResultsDiv,
  sharedDriveButton,
  personalDriveButton,
  pickerProgressDiv,
  localProgressDiv,
  localProgressFillDiv,
  compareTipDiv,
  syncModalDiv,
  syncText,
} from "./dom.js";
import type { PickerPickedEvent } from "@googleworkspace/drive-picker-element";

import {
  showStatus,
  updateProgress,
  getRelativePath,
  updateCompareButtonState,
  getFileName,
  createPickerElement,
  getTextHash,
  normalizeText,
  getFolderPath,
  hideButtons,
} from "./utility.js";

import { INode } from "./types.js";

import { displayComparisonResults, displayFileList } from "./display.js";

import {
  getAllFilesInDriveFolder,
  getSharedId,
  getRequestToken,
  uploadFilesToDrive,
  getDriveFolderPath
} from "./google_drive.js";

let userToken: string = "";
export let cancelUpload = false;
// State
const localFiles: INode[] = [];
const googleFiles: INode[] = [];

// Other
const restrictedExt = [".pdf", ".png", ".jpg", ".jpeg"];
const allowedExt = [".docx", ".xlsx", ".pptx"];
let localOnlyFiles: INode[] = [];
let rootID: string = "";

export const onLocalPickerChange = async () => {
  if (!localPicker.files || localPicker.files.length === 0) {
    localStatusDiv.style.display = "none";
    localFilesDiv.style.display = "none";
    localFiles.length = 0;
    updateCompareButtonState(compareButton, localFiles, googleFiles);
    return;
  }

  localFiles.length = 0;
  localPicker.style.visibility = "hidden";
  localProgressDiv.style.display = "block";
  setCancelUpload(false);
  let index = 1;
  // Process local files and build structure
  for (const file of localPicker.files) {
    if (cancelUpload) {
      break;
    }
    const relativePath = getRelativePath(file.webkitRelativePath);
    const file_name = getFileName(file.webkitRelativePath);
    const fileText = normalizeText(await file.text());

    const totalFiles = localPicker.files.length;

    const percentage = (index / totalFiles) * 100;
    updateProgress(localProgressFillDiv, percentage, file_name, true);
    index++;
    let hash: any = "None";
    const canHash = !restrictedExt.some(extension => file.name.toLowerCase().endsWith(extension));
    if (canHash) { // Hash content of hashable files from hash list
      hash = await getTextHash(fileText);
      console.log(`Local hash for ${file.name} is: ${hash}`);
    }
    localFiles.push(INode(relativePath, file_name, file.size, file.type, hash, "", file));

  }

  showStatus(
    localStatusDiv,
    `Selected ${localFiles.length} files from local folder`,
    "success",
  );
  localPicker.style.visibility = "visible";
  localProgressDiv.style.display = "none";
  displayFileList(localFilesDiv, localFiles);
  updateCompareButtonState(compareButton, localFiles, googleFiles);
};

export const onGooglePickerAuth = (event: any) => {
  console.log("Authenticated event:", event);

  // If token is included in the event detail
  if (event.detail && event.detail.token) {
    userToken = event.detail.token;
    console.log("Access token:", userToken);
  }
};

export const onGooglePickerPicked = async (event: PickerPickedEvent) => {
  try {
    googleFiles.length = 0;
    const googleFolderResponse = event.detail.docs;
    rootID = googleFolderResponse[0].id;
    for (const file of googleFolderResponse) {
      const file_id = file.id as string;
      const file_name = file.name as string;
      console.log("file name is ", file_name, " and file_id is ", file_id);
      const sharedId = await getSharedId(file_id);

      if (file.mimeType === "application/vnd.google-apps.folder") {
        console.log(`Adding folder ${file_name} with id ${file_id}`);
        await getAllFilesInDriveFolder(
          userToken,
          file.id,
          sharedId,
          googleFiles,
        );
      } else {
        console.log(`Adding file ${file_name} with id ${file_id}`);
        const file_size = Number(file.size);
        googleFiles.push(INode(file_id, file_name, file_size, file.mimeType, "temp", ""));
      }
    }

    if (googleFiles.length === 0) {
      showStatus(
        driveStatusDiv,
        "No files selected from Google Drive",
        "error",
      );
      driveFilesDiv.style.display = "none";
      updateCompareButtonState(compareButton, localFiles, googleFiles);
      return;
    }

    const mimeCompare: Record<string, string> = {
      "application/vnd.google-apps.document": ".docx",

      "application/vnd.google-apps.spreadsheet": ".xlsx",

      "application/vnd.google-apps.presentation": ".pptx",
    };

    googleFiles.forEach((file) => {
      const extension = mimeCompare[file.fileType];

      if (extension) {
        file.name += extension;

        console.log(`CHANGING TO ${extension}`);
      }
    });

    showStatus(
      driveStatusDiv,
      `Selected ${googleFiles.length} items from Google Drive`,
      "success",
    );
    displayFileList(driveFilesDiv, googleFiles);
    updateCompareButtonState(compareButton, localFiles, googleFiles);
  } catch (error: any) {
    showStatus(
      driveStatusDiv,
      `Error processing Google Drive selection: ${error.message}`,
      "error",
    );
  }
  sharedDriveButton.style.visibility = "visible";
  personalDriveButton.style.visibility = "visible";
  pickerProgressDiv.style.display = "none";
};

export function setCancelUpload(value: boolean) {
  cancelUpload = value;
}
export const onCancelButtonClick = async (e: MouseEvent) => {
  setCancelUpload(true);
};

export const onSyncButtonClick = async (e: MouseEvent) => {
  e.preventDefault();

  if (localOnlyFiles.length === 0) {
    alert("No files to sync");
    return;
  }

  const confirmSync = confirm(
    `This will sync:\n- ${localOnlyFiles.length} files to Google Drive\n\nProceed?`,
  );

  if (!confirmSync) return;

  syncButton.disabled = true;
  progressBarDiv.style.display = "block";
  syncModalDiv.style.visibility = "visible";

  // Cache folder to avoid creation of the same folder multiple times, upload file to respective folder if it only exists locally.
  try {
    const folderCache = new Map<string, string>();

    for (const file of localOnlyFiles) {
      const folderPath = getFolderPath(file);

      let folderId: string;
      if (folderCache.has(folderPath)) {
        folderId = folderCache.get(folderPath)!;
      } else {
        folderId = await getDriveFolderPath(folderPath, rootID);
        folderCache.set(folderPath, folderId);
      }

      file.parentId = folderId;
    }

    await hideButtons([syncButton, compareButton], async () => {
      await uploadFilesToDrive(localOnlyFiles);
    });
    progressBarDiv.style.display = "none";
    const sharedId = await getSharedId(rootID)
    googleFiles.length = 0;
    syncText.textContent = "Almost there... Please wait while we compare your newly synced files";
    await getAllFilesInDriveFolder(
      userToken,
      rootID,
      sharedId,
      googleFiles,
    );

    sharedDriveButton.style.visibility = "visible";
    personalDriveButton.style.visibility = "visible";
    pickerProgressDiv.style.display = "none";
    showStatus(
      driveStatusDiv,
      `Selected ${googleFiles.length} items from Google Drive`,
      "success",
    );
    displayFileList(driveFilesDiv, googleFiles);
    compareButton.click();
  } catch (error: any) {
    alert(`Sync failed: ${error.message}`);
  } finally {
    syncButton.disabled = false;
  }
  syncModalDiv.style.visibility = "hidden";
  syncText.textContent = "Please wait while your files are being synchronized";
};

// Handle comparison between local and drive files
export const onCompareButtonClick = async (e: MouseEvent) => {
  e.preventDefault();
  compareTipDiv.style.visibility = "hidden";
  if (localFiles.length === 0 || googleFiles.length === 0) {
    showStatus(
      comparisonResultsDiv,
      "Please select both local folder and Google Drive items first",
      "error",
    );
    return;
  }

  compareButton.disabled = true;
  progressBarDiv.style.display = "block";

  try {
    function normalizeFileName(name: string): string {
      return name
        .normalize("NFC")
        .replace(/\s+/g, " ")
        .replace(/[\u0000-\u001F\u00A0\u00AD\u200B\u200D]+/g, "")
        .trim()
        .toLowerCase();
    }

    function isGoogleNativeFile(fileName: string): boolean {
      return allowedExt.some(ext => fileName.toLowerCase().endsWith(ext));
    }

    function compareFiles(localFile: any, driveFile: any): boolean {
      const localName = normalizeFileName(localFile.name);
      const driveName = normalizeFileName(driveFile.name);
      const namesMatch = localName === driveName;

      // Compare only by name if file is native to google, otherwise use hash, size, and name
      if (isGoogleNativeFile(localFile.name) || isGoogleNativeFile(driveFile.name)) {
        return namesMatch;
      } else {
        return (namesMatch && localFile.size === driveFile.size) || (localFile.size === driveFile.size && localFile.hash === driveFile.hash);
      }
    }

    // Search whether a file exists only locally or on drive
    function onlySearch(firstList: any[], secondList: any[]): any[] {
      return firstList.filter(
        (firstItem) =>
          !secondList.some((secondItem) => compareFiles(firstItem, secondItem)),
      );
    }

    const onlyLocal = onlySearch(localFiles, googleFiles);
    const onlyDrive = onlySearch(googleFiles, localFiles);

    localOnlyFiles = [];
    localOnlyFiles.push(...onlyLocal);

    const common = localFiles.filter(localFile =>
      googleFiles.some(driveFile => compareFiles(localFile, driveFile))
    );

    // Display results
    displayComparisonResults(
      comparisonResultsDiv,
      onlyLocal,
      onlyDrive,
      common,
    );

    syncButton.style.display = "inline-block";
    syncButton.disabled = false;
  } catch (error: any) {
    showStatus(
      comparisonResultsDiv,
      `Comparison failed: ${error.message}`,
      "error",
    );
  } finally {
    compareButton.disabled = false;
    setTimeout(() => {
      progressBarDiv.style.display = "none";
    }, 500);
  }
};

export const onPickerButtonClick = async (isShared: boolean) => {
  const requestAccessToken = await getRequestToken();
  await createPickerElement(isShared, requestAccessToken);
};
