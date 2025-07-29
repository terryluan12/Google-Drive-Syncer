import { INode } from "./types.js";
import { formatFileSize } from "./utility.js";

export function displayFileList(
  container: HTMLDivElement,
  fileStructure: INode[],
) {
  container.innerHTML = "";
  container.style.display = "block";

  fileStructure.slice(0, 50).forEach((file: INode) => {
    // Limit display to first 50 files
    const fileItem = document.createElement("div");
    fileItem.className = "file-item";

    fileItem.textContent = `${file.name} (${formatFileSize(file.size)})`;

    container.appendChild(fileItem);
  });

  if (fileStructure.length > 50) {
    const moreItem = document.createElement("div");
    moreItem.className = "file-item";
    moreItem.textContent = `... and ${fileStructure.length - 50} more files`;
    moreItem.style.fontStyle = "italic";
    moreItem.style.color = "#666";
    container.appendChild(moreItem);
  }
}

export function displayComparisonResults(
  comparisonResults: HTMLDivElement,
  onlyLocal: INode[],
  onlyDrive: INode[],
  common: INode[],
) {
  comparisonResults.style.display = "block";
  comparisonResults.innerHTML = `
                <h4>📊 Comparison Results</h4>
                
                <div class="comparison-category">
                    <h4 style="color: #28a745;">✅ Files in both locations (${
                      common.length
                    })</h4>
                    ${
                      common.length > 0
                        ? common
                            .slice(0, 10)
                            .map(
                              (file: INode) =>
                                `<div style="font-family: monospace; font-size: 12px; padding: 2px 0;">${file.name}</div>`,
                            )
                            .join("") +
                          (common.length > 10
                            ? `<div style="font-style: italic; color: #666;">... and ${
                                common.length - 10
                              } more</div>`
                            : "")
                        : '<div style="color: #666; font-style: italic;">No common files found</div>'
                    }
                </div>

                <div class="comparison-category">
                    <h4 style="color: #ffc107;">📁 Only in local folder (${
                      onlyLocal.length
                    })</h4>
                    ${
                      onlyLocal.length > 0
                        ? onlyLocal
                            .slice(0, 10)
                            .map(
                              (file: INode) =>
                                `<div style="font-family: monospace; font-size: 12px; padding: 2px 0;">${file.name}</div>`,
                            )
                            .join("") +
                          (onlyLocal.length > 10
                            ? `<div style="font-style: italic; color: #666;">... and ${
                                onlyLocal.length - 10
                              } more</div>`
                            : "")
                        : '<div style="color: #666; font-style: italic;">No local-only files</div>'
                    }
                </div>

                <div class="comparison-category">
                    <h4 style="color: #17a2b8;">☁️ Only in Google Drive (${
                      onlyDrive.length
                    })</h4>
                    ${
                      onlyDrive.length > 0
                        ? onlyDrive
                            .slice(0, 10)
                            .map(
                              (file: INode) =>
                                `<div style="font-family: monospace; font-size: 12px; padding: 2px 0;">${file.name}</div>`,
                            )
                            .join("") +
                          (onlyDrive.length > 10
                            ? `<div style="font-style: italic; color: #666;">... and ${
                                onlyDrive.length - 10
                              } more</div>`
                            : "")
                        : '<div style="color: #666; font-style: italic;">No drive-only files</div>'
                    }
                </div>
            `;
}
