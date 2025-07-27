import { DirectoryINode, INode } from "./types.js";
import { formatFileSize } from "./utility.js";

export function displayFileList(
  container: HTMLDivElement,
  fileStructure: DirectoryINode | any[],
  isLocal = true,
) {
  container.innerHTML = "";
  container.style.display = "block";

  const fileArray = isLocal
    ? Array.from(fileStructure)
    : fileStructure.children;
  (fileArray as INode[]).slice(0, 50).forEach((file: INode) => {
    // Limit display to first 50 files
    const fileItem = document.createElement("div");
    fileItem.className = "file-item";

    if (isLocal) {
      fileItem.textContent = `${file.webkitRelativePath} (${formatFileSize(
        file.size,
      )})`;
    } else {
      fileItem.textContent = `${file.name}`;
    }

    container.appendChild(fileItem);
  });

  if (fileArray.length > 50) {
    const moreItem = document.createElement("div");
    moreItem.className = "file-item";
    moreItem.textContent = `... and ${fileArray.length - 50} more files`;
    moreItem.style.fontStyle = "italic";
    moreItem.style.color = "#666";
    container.appendChild(moreItem);
  }
}

export function displayComparisonResults(
  comparisonResults: HTMLDivElement,
  data: any,
) {
  comparisonResults.style.display = "block";
  comparisonResults.innerHTML = `
                <h4>📊 Comparison Results</h4>
                
                <div class="comparison-category">
                    <h4 style="color: #28a745;">✅ Files in both locations (${
                      data.common.length
                    })</h4>
                    ${
                      data.common.length > 0
                        ? data.common
                            .slice(0, 10)
                            .map(
                              (file: any) =>
                                `<div style="font-family: monospace; font-size: 12px; padding: 2px 0;">${file}</div>`,
                            )
                            .join("") +
                          (data.common.length > 10
                            ? `<div style="font-style: italic; color: #666;">... and ${
                                data.common.length - 10
                              } more</div>`
                            : "")
                        : '<div style="color: #666; font-style: italic;">No common files found</div>'
                    }
                </div>

                <div class="comparison-category">
                    <h4 style="color: #ffc107;">📁 Only in local folder (${
                      data.onlyLocal.length
                    })</h4>
                    ${
                      data.onlyLocal.length > 0
                        ? data.onlyLocal
                            .slice(0, 10)
                            .map(
                              (file: any) =>
                                `<div style="font-family: monospace; font-size: 12px; padding: 2px 0;">${file}</div>`,
                            )
                            .join("") +
                          (data.onlyLocal.length > 10
                            ? `<div style="font-style: italic; color: #666;">... and ${
                                data.onlyLocal.length - 10
                              } more</div>`
                            : "")
                        : '<div style="color: #666; font-style: italic;">No local-only files</div>'
                    }
                </div>

                <div class="comparison-category">
                    <h4 style="color: #17a2b8;">☁️ Only in Google Drive (${
                      data.onlyDrive.length
                    })</h4>
                    ${
                      data.onlyDrive.length > 0
                        ? data.onlyDrive
                            .slice(0, 10)
                            .map(
                              (file: any) =>
                                `<div style="font-family: monospace; font-size: 12px; padding: 2px 0;">${file}</div>`,
                            )
                            .join("") +
                          (data.onlyDrive.length > 10
                            ? `<div style="font-style: italic; color: #666;">... and ${
                                data.onlyDrive.length - 10
                              } more</div>`
                            : "")
                        : '<div style="color: #666; font-style: italic;">No drive-only files</div>'
                    }
                </div>
            `;
}
