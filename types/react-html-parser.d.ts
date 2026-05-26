declare module "react-html-parser" {
    import { ReactElement } from "react";

    interface Node {
        type: string;
        name: string;
        children: Node[];
        next: Node;
        prev: Node;
        parent: Node;
        attribs:  { [key: string]: string };
        data: string;
    }

    type TransformFunction = (
        node: Node,
        index: number
    ) => ReactElement<any> | string | undefined | null;

    export default function ReactHtmlParser(
      html: string,
      options?: {
        decodeEntities?: boolean;
        transform?: TransformFunction;
        preprocessNodes?: (nodes: Node[]) => Node[];
      }
    ): ReactElement<any>;

    export function convertNodeToElement(
      node: Node,
      index: number,
      transform: TransformFunction
    ): ReactElement<any>;
}