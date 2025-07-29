import type { DrivePickerElement } from "@googleworkspace/drive-picker-element";


// Buttons
export const sharedDriveButton = document.getElementById("sharedDriveButton") as HTMLInputElement;
export const personalDriveButton = document.getElementById("personalDriveButton") as HTMLInputElement;
export const syncButton = document.getElementById("syncButton") as HTMLButtonElement;
export const compareButton = document.getElementById("compareButton") as HTMLButtonElement;

// Pickers
export const sharedDrivePicker = document.getElementById("sharedDrivePicker") as DrivePickerElement;
export const personalDrivePicker = document.getElementById("personalDrivePicker") as DrivePickerElement;
export const localPicker = document.getElementById("localPicker") as HTMLInputElement;

// Divs
export const localStatusDiv = document.getElementById("localStatus") as HTMLDivElement;
export const driveStatusDiv = document.getElementById("driveStatus") as HTMLDivElement;
export const localFilesDiv = document.getElementById("localFiles") as HTMLDivElement;
export const driveFilesDiv = document.getElementById("driveFiles") as HTMLDivElement;
export const comparisonResultsDiv = document.getElementById("comparisonResults") as HTMLDivElement;
export const progressBarDiv = document.getElementById("progressBar") as HTMLDivElement;
export const progressFillDiv = document.getElementById("progressFill") as HTMLDivElement;
