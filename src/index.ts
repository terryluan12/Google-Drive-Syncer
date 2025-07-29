console.log("Enhanced Syncer loaded!");

import type {
  DrivePickerElement,
  PickerPickedEvent,
} from "@googleworkspace/drive-picker-element";

import {
  showStatus,
  updateProgress,
  getRelativePath,
  updateCheckButtonState,
  getFileName,
} from "./utility.js";

import { INode } from "./types.js";

import { displayComparisonResults, displayFileList } from "./display.js";

import {
  getAllFilesInDriveFolder,
  getSharedId,
  requestToken,
} from "./google_drive.js";

// DOM elements
const folderInput = document.getElementById("folderInput") as HTMLInputElement;
const sharedDriveButton = document.getElementById(
  "sharedDriveButton",
) as HTMLInputElement;
const personalDriveButton = document.getElementById(
  "personalDriveButton",
) as HTMLInputElement;
const sharedDrivePicker = document.getElementById(
  "sharedDrivePicker",
) as DrivePickerElement;

const personalDrivePicker = document.getElementById(
  "personalDrivePicker",
) as DrivePickerElement;
const checkButton = document.getElementById("check") as HTMLButtonElement;
const syncButton = document.getElementById("syncButton") as HTMLButtonElement;
const localStatus = document.getElementById("localStatus") as HTMLDivElement;
const driveStatus = document.getElementById("driveStatus") as HTMLDivElement;
const localFilesDiv = document.getElementById("localFiles") as HTMLDivElement;
const driveFiles = document.getElementById("driveFiles") as HTMLDivElement;
const comparisonResults = document.getElementById(
  "comparisonResults",
) as HTMLDivElement;
const progressBar = document.getElementById("progressBar") as HTMLDivElement;
const progressFill = document.getElementById("progressFill") as HTMLDivElement;

// State
const localFiles: INode[] = [];
const googleFiles: INode[] = [];
const localOnlyFiles: INode[] = [];

// Handle local folder selection
folderInput.addEventListener("change", () => {
  if (!folderInput.files || folderInput.files.length === 0) {
    localStatus.style.display = "none";
    localFilesDiv.style.display = "none";
    localFiles.length = 0;
    updateCheckButtonState(checkButton, localFiles, googleFiles);
    return;
  }

  localFiles.length = 0;

  // Process files and build structure
  for (const file of folderInput.files) {
    const relativePath = getRelativePath(file.webkitRelativePath);
    const file_name = getFileName(file.webkitRelativePath);

    localFiles.push(INode(relativePath, file_name, file.size));
  }

  showStatus(
    localStatus,
    `Selected ${folderInput.files.length} files from local folder`,
    "success",
  );
  displayFileList(localFilesDiv, localFiles);
  updateCheckButtonState(checkButton, localFiles, googleFiles);
});

let userToken: string = "";
sharedDrivePicker.addEventListener("picker:authenticated", (event) => {
  console.log("Authenticated event:", event);

  // If token is included in the event detail
  if (event.detail && event.detail.token) {
    userToken = event.detail.token;
    console.log("Access token:", userToken);
  }
});

sharedDrivePicker.addEventListener(
  "picker:picked",
  async (event: PickerPickedEvent) => {
    try {
      googleFiles.length = 0;
      const googleFolderResponse = event.detail.docs;

      for (const file of googleFolderResponse) {
        const file_id = file.id as string;
        const file_name = file.name as string;
        // TODO: Deal with personal files. Currently assuming that it's a shared file
        const sharedId = (await getSharedId(file_id)) as string;

        if (file.mimeType === "application/vnd.google-apps.folder") {
          console.log(`Adding folder ${file_name} with id ${file_id}`);
          await getAllFilesInDriveFolder(
            userToken,
            file.id,
            sharedId,
            googleFiles,
          );
          console.log(`Files is ${googleFiles}`);
        } else {
          console.log(`Adding file ${file_name} with id ${file_id}`);
          const file_size = Number(file.size);
          googleFiles.push(INode(file_id, file_name, file_size));
        }
      }

      if (googleFiles.length === 0) {
        showStatus(driveStatus, "No files selected from Google Drive", "error");
        driveFiles.style.display = "none";
        updateCheckButtonState(checkButton, localFiles, googleFiles);
        return;
      }

      showStatus(
        driveStatus,
        `Selected ${googleFiles.length} items from Google Drive`,
        "success",
      );
      displayFileList(driveFiles, googleFiles);
      updateCheckButtonState(checkButton, localFiles, googleFiles);
    } catch (error: any) {
      showStatus(
        driveStatus,
        `Error processing Google Drive selection: ${error.message}`,
        "error",
      );
    }
  },
);

personalDrivePicker.addEventListener("picker:authenticated", (event) => {
  console.log("Authenticated event:", event);

  // If token is included in the event detail
  if (event.detail && event.detail.token) {
    userToken = event.detail.token;
    console.log("Access token:", userToken);
  }
});

personalDrivePicker.addEventListener(
  "picker:picked",
  async (event: PickerPickedEvent) => {
    try {
      googleFiles.length = 0;
      const googleFolderResponse = event.detail.docs;

      for (const file of googleFolderResponse) {
        const file_id = file.id as string;
        const file_name = file.name as string;
        // TODO: Deal with personal files. Currently assuming that it's a shared file
        const sharedId = (await getSharedId(file_id)) as string;

        if (file.mimeType === "application/vnd.google-apps.folder") {
          console.log(`Adding folder ${file_name} with id ${file_id}`);
          await getAllFilesInDriveFolder(
            userToken,
            file.id,
            sharedId,
            googleFiles,
          );
          console.log(`Files is ${googleFiles}`);
        } else {
          console.log(`Adding file ${file_name} with id ${file_id}`);
          const file_size = Number(file.size);
          googleFiles.push(INode(file_id, file_name, file_size));
        }
      }

      if (googleFiles.length === 0) {
        showStatus(driveStatus, "No files selected from Google Drive", "error");
        driveFiles.style.display = "none";
        updateCheckButtonState(checkButton, localFiles, googleFiles);
        return;
      }

      showStatus(
        driveStatus,
        `Selected ${googleFiles.length} items from Google Drive`,
        "success",
      );
      displayFileList(driveFiles, googleFiles);
      updateCheckButtonState(checkButton, localFiles, googleFiles);
    } catch (error: any) {
      showStatus(
        driveStatus,
        `Error processing Google Drive selection: ${error.message}`,
        "error",
      );
    }
  },
);

// Compare files
checkButton.addEventListener("click", async (e) => {
  e.preventDefault();

  if (localFiles.length === 0 || googleFiles.length === 0) {
    showStatus(
      comparisonResults,
      "Please select both local folder and Google Drive items first",
      "error",
    );
    return;
  }

  checkButton.disabled = true;
  progressBar.style.display = "block";
  updateProgress(progressFill, 0);

  try {
    // Compare Implementation
    const driveFileNames = googleFiles.map((f) => f.name);

    const onlyLocal = localFiles.filter((localFile) => {
      return !driveFileNames.includes(localFile.name);
    });

    const onlyDrive = googleFiles.filter((driveFile) => {
      return !localFiles.some((localFile) => localFile.name === driveFile.name);
    });

    const common = localFiles.filter((localFile) => {
      return driveFileNames.includes(localFile.name);
    });

    updateProgress(progressFill, 100);

    // Display results
    displayComparisonResults(comparisonResults, onlyLocal, onlyDrive, common);

    syncButton.style.display = "inline-block";
    syncButton.disabled = false;
  } catch (error: any) {
    showStatus(
      comparisonResults,
      `Comparison failed: ${error.message}`,
      "error",
    );
  } finally {
    checkButton.disabled = false;
    setTimeout(() => {
      progressBar.style.display = "none";
    }, 1000);
  }
});

sharedDriveButton.addEventListener("click", async () => {
  requestToken();
});

personalDriveButton.addEventListener("click", async () => {
  requestToken();
});

// Sync functionality (placeholder)
syncButton.addEventListener("click", async (e) => {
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
  progressBar.style.display = "block";
  updateProgress(progressFill, 0);

  try {
    // Sync Implementation
  } catch (error: any) {
    alert(`Sync failed: ${error.message}`);
  } finally {
    syncButton.disabled = false;
    setTimeout(() => {
      progressBar.style.display = "none";
    }, 1000);
  }
});

// Initialize
updateCheckButtonState(checkButton, localFiles, googleFiles);
