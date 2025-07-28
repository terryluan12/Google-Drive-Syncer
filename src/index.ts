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
} from "./utility.js";

import { DirectoryINode, FileListDNode, INode } from "./types.js";

import { displayComparisonResults, displayFileList } from "./display.js";

import {
  getDescendantStructure,
  getSharedId,
  requestToken,
} from "./google_drive.js";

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

let google_token_authenticated = false;

// State
let localFileStructure = new Map();
let googleFolders: any[] = [];
let descendantFolders: any[] = [];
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
  const fileList = folderInput.files;
  if (fileList) {
    const directoryList = FileListDNode(folderInput.files);
    displayFileList(localFiles, directoryList, true);
  }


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
      const folder_structure: DirectoryINode = INode(
        "null",
        "Root folder",
        "application/vnd.google-apps.document",
        [],
      ) as DirectoryINode;
      googleFolders = event.detail.docs || [];

      for (const file of googleFolders) {
        const file_id = file.id as string;
        const file_name = file.name as string;
        const file_type = file.mimeType as string;

        // TODO: Deal with personal files. Currently assuming that it's a shared file
        const sharedId = (await getSharedId(file_id)) as string;

        if (file.mimeType === "application/vnd.google-apps.folder") {
          console.log(`Adding folder ${file_name} with id ${file_id}`);
          folder_structure.children = folder_structure.children.concat(
            await getDescendantStructure(userToken, file.id, sharedId),
          );


        } else {
          console.log(`Adding file ${file_name} with id ${file_id}`);
          folder_structure.children!.push(INode(file_id, file_name, file_type));
          console.log(`Selected non-folder: ${file}`);
        }
      }

      if (folder_structure.children.length === 0) {
        showStatus(driveStatus, "No files selected from Google Drive", "error");
        driveFiles.style.display = "none";
        updateCheckButtonState(checkButton, localFileStructure, googleFolders);
        return;
      }

      showStatus(
        driveStatus,
        `Selected ${folder_structure.children.length} items from Google Drive`,
        "success",
      );
      displayFileList(driveFiles, folder_structure, false);
      console.log("FOLDER: ", folder_structure);
      descendantFolders = folder_structure.children;
      descendantFolders.forEach(childFolder => {
        if (childFolder.children) descendantFolders.push(...childFolder.children);
      })

      descendantFolders.forEach(file => {
        if (file.fileType == "application/vnd.google-apps.document") file.name += ".docx";
      })
      console.log("DESCENDANTS", descendantFolders);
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
    const driveFileNames = descendantFolders.map((f) => f.name);
    console.log("STRUCTURE", googleFolders);
    console.log("DRIVE FILES:", driveFileNames);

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

driveInput.addEventListener("click", async () => {
  drivePicker.visible = true;

  if (!google_token_authenticated) {
    requestToken();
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
