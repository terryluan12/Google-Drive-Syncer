type BaseINode = {
  id: string;
  name: string;
  size: number;
  fileType: string;
  hash: string;
};

type FileINode = BaseINode & {
  isDirectory: false;
};

export type DirectoryINode = BaseINode & {
  isDirectory: true;
  children: INode[];
};

export type INode = FileINode;

export function INode(id: string, name: string, size: number, fileType: string, hash: string): INode {
  return {
    id: id,
    name: name,
    size: size,
    isDirectory: false,
    fileType: fileType,
    hash: hash
  };
}