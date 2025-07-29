console.log("Enhanced Syncer loaded!");

import {
  localPicker,
  sharedDrivePicker,
  personalDrivePicker,
  compareButton,
  sharedDriveButton,
  personalDriveButton,
  syncButton,
} from "./dom.js";

import {
  onLocalPickerChange,
  onGooglePickerAuth,
  onGooglePickerPicked,
  onSyncButtonClick,
  onCompareButtonClick,
  onPickerButtonClick,
} from "./events.js";

import { updateCompareButtonState } from "./utility.js";


// Pickers
sharedDrivePicker.addEventListener("picker:authenticated", onGooglePickerAuth);
sharedDrivePicker.addEventListener("picker:picked", onGooglePickerPicked);
personalDrivePicker.addEventListener("picker:authenticated", onGooglePickerAuth);
personalDrivePicker.addEventListener("picker:picked", onGooglePickerPicked);
localPicker.addEventListener("change", onLocalPickerChange);

// Picker Button
sharedDriveButton.addEventListener("click", onPickerButtonClick);
personalDriveButton.addEventListener("click", onPickerButtonClick);

// Compare files
compareButton.addEventListener("click", onCompareButtonClick);

// Sync functionality (placeholder)
syncButton.addEventListener("click", onSyncButtonClick);

// Initialize
updateCompareButtonState(compareButton, [], []);
