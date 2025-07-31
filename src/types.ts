type BaseINode = {
  id: string;
  name: string;
  size: number;
  fileType: string;
  hash: any;
};

type FileINode = BaseINode & {
  isDirectory: false;
};

export type DirectoryINode = BaseINode & {
  isDirectory: true;
  children: INode[];
};

export type INode = FileINode;

export function INode(id: string, name: string, size: number, fileType: string, hash: any): INode {
  return {
    id: id,
    name: name,
    size: size,
    isDirectory: false,
    fileType: fileType,
    hash: hash
  };
}