type BaseINode = {
  id: string;
  name: string;
  //fileType: string;
  size: number;
};

type FileINode = BaseINode & {
  isDirectory: false;
// <<<<<<< child-comparing
//   children: undefined;
//   size: number;
//   relativePath: string;
// =======
};

export type DirectoryINode = BaseINode & {
  isDirectory: true;
  children: INode[];
};

export type INode = FileINode;

// <<<<<<< child-comparing
// export function FileListDNode(fileList: FileList): DirectoryINode {
//   const children: FileINode[] = Array.from(fileList).map((file, index) => ({
//     id: `${index}`,
//     name: file.name,
//     isDirectory: false,
//     children: undefined,
//     size: file.size,
//     relativePath: (file as any).webkitRelativePath || file.name,
//     fileType: file.type
//   }));

//   const directoryNode: DirectoryINode = {
//     id: 'root',
//     name: 'Uploaded Files',
//     fileType: 'Folder',
//     isDirectory: true,
//     children,
//   };

//   return directoryNode;
// }


// export function INode(
//   id: string,
//   name: string,
//   fileType: string,
//   childrenOrFileInfo?: INode[] | { size: number; relativePath: string }
// ): INode {
//   if (Array.isArray(childrenOrFileInfo)) {
//     return {
//       id,
//       name,
//       fileType: "Folder",
//       isDirectory: true,
//       children: childrenOrFileInfo,
//     } as DirectoryINode;
//   } else if (childrenOrFileInfo == undefined) {
//     //console.log(name, id); Displays all subfolders and subfiles
//     return {
//       id,
//       name,
//       fileType,
//       isDirectory: false,
//       children: undefined,
//     } as FileINode;
//   }

//   throw new Error("Invalid arguments passed to createINode");
export function INode(id: string, name: string, size: number): INode {
  return {
    id: id,
    name: name,
    size: size,
    isDirectory: false,
  };
}

// export function INode(
//   id: string,
//   name: string,
//   children: INode[] | undefined = undefined,
// ): INode {
//   if (children == undefined) {
//     return {
//       id: id,
//       name: name,
//       isDirectory: false,
//       children: children,

//     };
//   } else {
//     return {
//       id: id,
//       name: name,
//       isDirectory: true,
//       children: children,

//     };