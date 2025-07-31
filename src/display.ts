import { INode } from "./types.js";
import { formatFileSize } from "./utility.js";

export function displayFileList(
  container: HTMLDivElement,
  fileStructure: INode[],
) {
  container.innerHTML = "";
  container.style.display = "block";
  let totalSize = 0;
  fileStructure.forEach((file: INode) => {
    // Limit display to first 50 files
    const fileItem = document.createElement("div");
    const sizeDisplay = file.size ? formatFileSize(file.size) : '';
    totalSize += file.size ? file.size : 0;
    fileItem.className = "file-item";

    fileItem.textContent = `${file.name} (${sizeDisplay})`;

    container.appendChild(fileItem);
  });
  const sizeTotal = document.createElement("div");
  sizeTotal.textContent = `Total size: ${formatFileSize(totalSize)}`
  container.appendChild(sizeTotal);
  // if (fileStructure.length > 50) {
  //   const moreItem = document.createElement("div");
  //   moreItem.className = "file-item";
  //   moreItem.textContent = `... and ${fileStructure.length - 50} more files`;
  //   moreItem.style.fontStyle = "italic";
  //   moreItem.style.color = "#666";
  //   container.appendChild(moreItem);
  // }
}


export function displayComparisonResults(
  comparisonResults: HTMLDivElement,
  onlyLocal: INode[],
  onlyDrive: INode[],
  common: INode[],
) {
  comparisonResults.style.display = "block";

  renderFileList(common, "common-files-list", "common-count");
  renderFileList(onlyLocal, "local-files-list", "local-count", "600");
  renderFileList(onlyDrive, "drive-files-list", "drive-count", "600");
}

function renderFileList(
  files: INode[],
  containerId: string,
  countId: string,
  fontWeight: string = "normal"
) {
  let currentIndex = 0;

  const container = document.getElementById(containerId)!;
  const countSpan = document.getElementById(countId)!;


  container.innerHTML = "";
  countSpan.textContent = files.length.toString();

  if (files.length === 0) {
    const empty = document.createElement("div");
    empty.style.cssText = "color: #e9ecef; font-style: italic;";
    empty.textContent = "No files found";
    container.appendChild(empty);
    return;
  }
  const renderBatch = () => {
    const batch = files;
    for (const file of batch) {
      const item = document.createElement("div");
      item.style.cssText = `font-family: monospace; font-size: 12px; padding: 2px 0; overflow-wrap: break-word; font-weight: ${fontWeight};`;
      item.textContent = file.name;
      container.appendChild(item);
    }
  };
  renderBatch();
}

