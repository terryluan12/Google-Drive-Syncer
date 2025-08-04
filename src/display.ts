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
    if (file.name.length > 70) {
      fileItem.textContent = `${file.name.substring(0, 70)}... (${sizeDisplay})`;
    }
    else {
      fileItem.textContent = `${file.name} (${sizeDisplay})`;
    }


    container.appendChild(fileItem);
  });
  const sizeTotal = document.createElement("div");
  sizeTotal.textContent = `Total size: ${formatFileSize(totalSize)}`
  container.appendChild(sizeTotal);
}


export function displayComparisonResults(
  comparisonResults: HTMLDivElement,
  onlyLocal: INode[],
  onlyDrive: INode[],
  common: INode[],
) {
  comparisonResults.style.display = "block";

  renderFileList(common, "common-files-list", "common-count", "600");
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
      item.style.cssText = ` padding: 5px 0; border-bottom: 1px solid #e9ecef; font-family: monospace; font-size: 12px; overflow-wrap: break-word; font-weight: ${fontWeight};`;
      item.textContent = file.name;
      container.appendChild(item);
    }
  };
  renderBatch();
}

