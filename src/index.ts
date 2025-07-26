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
  getDescendants,
  getSharedId,
} from "./utility.js";

import { displayComparisonResults, displayFileList } from "./display.js";

// DOM elements
const folderInput = document.getElementById("folderInput") as HTMLInputElement;
const driveInput = document.getElementById("driveInput") as HTMLInputElement;
const drivePicker = document.getElementById(
  "gdrivePicker",
) as DrivePickerElement;
const checkButton = document.getElementById("check") as HTMLButtonElement;
const syncButton = document.getElementById("syncButton") as HTMLButtonElement;
const localStatus = document.getElementById("localStatus") as HTMLDivElement;
const driveStatus = document.getElementById("driveStatus") as HTMLDivElement;
const localFiles = document.getElementById("localFiles") as HTMLDivElement;
const driveFiles = document.getElementById("driveFiles") as HTMLDivElement;
const comparisonResults = document.getElementById(
  "comparisonResults",
) as HTMLDivElement;
const progressBar = document.getElementById("progressBar") as HTMLDivElement;
const progressFill = document.getElementById("progressFill") as HTMLDivElement;

// State
let localFileStructure = new Map();
let googleFolders: any[] = [];
let comparisonData: any = null;

// Handle local folder selection
folderInput.addEventListener("change", () => {
  if (!folderInput.files || folderInput.files.length === 0) {
    localStatus.style.display = "none";
    localFiles.style.display = "none";
    localFileStructure.clear();
    updateCheckButtonState(checkButton, localFileStructure, googleFolders);
    return;
  }

  localFileStructure.clear();

  // Process files and build structure
  for (const file of folderInput.files) {
    const relativePath = getRelativePath(file.webkitRelativePath);
    localFileStructure.set(relativePath, {
      file: file,
      size: file.size,
      lastModified: file.lastModified,
      path: relativePath,
    });
  }

  showStatus(
    localStatus,
    `Selected ${folderInput.files.length} files from local folder`,
    "success",
  );
  displayFileList(localFiles, folderInput.files, true);
  updateCheckButtonState(checkButton, localFileStructure, googleFolders);
});

let userToken: string = "";
drivePicker.addEventListener("picker:authenticated", (event) => {
  console.log("Authenticated event:", event);

  // If token is included in the event detail
  if (event.detail && event.detail.token) {
    userToken = event.detail.token;
    console.log("Access token:", userToken);
  }
});

drivePicker.addEventListener(
  "picker:picked",
  async (event: PickerPickedEvent) => {
    try {
      const folder_id = event.detail.docs[0].id;
      const sharedId = getSharedId(folder_id);
      const customEvent = event;
      const descendants = [];
      googleFolders = customEvent.detail.docs || [];

      googleFolders.forEach(async (folder) => {
        if (folder.mimeType === "application/vnd.google-apps.folder") {
          descendants.push(folder.id);

          const subfolders = await getDescendants(userToken, folder.id);
          console.log("Subfolder:", subfolders);
          if (subfolders) {
            subfolders.forEach((subFolder) => {
              console.log("Subfolder:", subFolder.name, subFolder.id);
              descendants.push(subFolder.id);
              getDescendants(userToken, folder.id);
            });
          }
        }
      });

      // TODO: Make sure that Google Folders contains all descendents

      if (googleFolders.length === 0) {
        showStatus(driveStatus, "No files selected from Google Drive", "error");
        driveFiles.style.display = "none";
        updateCheckButtonState(checkButton, localFileStructure, googleFolders);
        return;
      }

      showStatus(
        driveStatus,
        `Selected ${googleFolders.length} items from Google Drive`,
        "success",
      );
      displayFileList(driveFiles, googleFolders, false);
      updateCheckButtonState(checkButton, localFileStructure, googleFolders);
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

  if (localFileStructure.size === 0 || googleFolders.length === 0) {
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
    const localFiles = Array.from(localFileStructure.keys());
    const driveFileNames = googleFolders.map((f) => f.name);

    const onlyLocal = localFiles.filter((localFile) => {
      const fileName = localFile.split("/").pop();
      return !driveFileNames.includes(fileName);
    });

    const onlyDrive = driveFileNames.filter((driveFile) => {
      return !localFiles.some(
        (localFile) => localFile.split("/").pop() === driveFile,
      );
    });

    const common = localFiles.filter((localFile) => {
      const fileName = localFile.split("/").pop();
      return driveFileNames.includes(fileName);
    });

    updateProgress(progressFill, 100);

    // Display results
    comparisonData = { onlyLocal, onlyDrive, common };
    displayComparisonResults(comparisonResults, comparisonData);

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

driveInput.addEventListener("click", () => {
  drivePicker.visible = true;

  if (drivePicker) {
    console.log("WOORKING");
  } else {
    console.error("Couldn't retrieve drive picker");
  }
});

// Sync functionality (placeholder)
syncButton.addEventListener("click", async (e) => {
  e.preventDefault();

  if (!comparisonData) {
    alert("Please run comparison first");
    return;
  }

  const confirmSync = confirm(
    `This will sync:\n- ${comparisonData.onlyLocal.length} files to Google Drive\n- ${comparisonData.onlyDrive.length} files from Google Drive\n\nProceed?`,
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
updateCheckButtonState(checkButton, localFileStructure, googleFolders);
