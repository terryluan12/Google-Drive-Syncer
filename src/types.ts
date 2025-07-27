type BaseINode = {
  id: string;
  name: string;
};

type FileINode = BaseINode & {
  isDirectory: false;
  children: undefined;
};

export type DirectoryINode = BaseINode & {
  isDirectory: true;
  children: INode[];
};

export type INode = FileINode | DirectoryINode;

export function INode(
  id: string,
  name: string,
  children: INode[] | undefined = undefined,
): INode {
  if (children == undefined) {
    return {
      id: id,
      name: name,
      isDirectory: false,
      children: children,
    };
  } else {
    return {
      id: id,
      name: name,
      isDirectory: true,
      children: children,
    };
  }
}
