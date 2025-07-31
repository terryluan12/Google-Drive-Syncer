console.log("Enhanced Syncer loaded!");

import {
  localPicker,
  compareButton,
  sharedDriveButton,
  personalDriveButton,
  syncButton,
  cancelButton
} from "./dom.js";

import {
  onLocalPickerChange,
  onSyncButtonClick,
  onCompareButtonClick,
  onPickerButtonClick,
  onCancelButtonClick
} from "./events.js";

import { updateCompareButtonState } from "./utility.js";
import { setCancelDriveScan } from "./events.js";


// Pickers
localPicker.addEventListener("change", onLocalPickerChange);

// Picker Button
sharedDriveButton.addEventListener("click", () => { onPickerButtonClick(true); setCancelDriveScan(false); });
personalDriveButton.addEventListener("click", () => { onPickerButtonClick(false); setCancelDriveScan(false); });

// Compare files
compareButton.addEventListener("click", onCompareButtonClick);

// Sync functionality (placeholder)
syncButton.addEventListener("click", onSyncButtonClick);

// Cancel upload
cancelButton.addEventListener("click", onCancelButtonClick);

// Initialize
updateCompareButtonState(compareButton, [], []);
