console.log("Enhanced Syncer loaded!");

import {
  localPicker,
  compareButton,
  sharedDriveButton,
  personalDriveButton,
  syncButton,
  cancelButtonLocal,
  cancelButtonDrive
} from "./dom.js";

import {
  onLocalPickerChange,
  onSyncButtonClick,
  onCompareButtonClick,
  onPickerButtonClick,
  onCancelButtonClick
} from "./events.js";

import { updateCompareButtonState } from "./utility.js";
import { setCancelUpload } from "./events.js";


// Pickers
localPicker.addEventListener("change", onLocalPickerChange);

// Picker Button
sharedDriveButton.addEventListener("click", () => { onPickerButtonClick(true); setCancelUpload(false); });
personalDriveButton.addEventListener("click", () => { onPickerButtonClick(false); setCancelUpload(false); });

// Compare files
compareButton.addEventListener("click", onCompareButtonClick);

// Sync functionality (placeholder)
syncButton.addEventListener("click", onSyncButtonClick);

// Cancel upload
cancelButtonLocal.addEventListener("click", onCancelButtonClick);
cancelButtonDrive.addEventListener("click", onCancelButtonClick);

// Initialize
updateCompareButtonState(compareButton, [], []);
