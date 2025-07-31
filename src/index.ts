console.log("Enhanced Syncer loaded!");

import {
  localPicker,
  compareButton,
  sharedDriveButton,
  personalDriveButton,
  syncButton,
} from "./dom.js";

import {
  onLocalPickerChange,
  onSyncButtonClick,
  onCompareButtonClick,
  onPickerButtonClick,
} from "./events.js";

import { updateCompareButtonState } from "./utility.js";


// Pickers
localPicker.addEventListener("change", onLocalPickerChange);

// Picker Button
sharedDriveButton.addEventListener("click", () => onPickerButtonClick(true));
personalDriveButton.addEventListener("click", () => onPickerButtonClick(false));

// Compare files
compareButton.addEventListener("click", onCompareButtonClick);

// Sync functionality (placeholder)
syncButton.addEventListener("click", onSyncButtonClick);

// Initialize
updateCompareButtonState(compareButton, [], []);
