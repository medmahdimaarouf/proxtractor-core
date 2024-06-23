import { DOMParser } from "xmldom";
import * as fs from "fs";

export default class XMLParser {
  public static parseSync(source: string, errorHandler?: (e: Error) => void): Document | null {
    let parser = new DOMParser({
      errorHandler: {
        error: (e) => {
          if (errorHandler) errorHandler(e);
          else throw e;
        },
        fatalError: (e) => {
          if (errorHandler) errorHandler(e);
          else throw e;
        },
      },
    });
    return parser.parseFromString(source, "text/xml");
  }

  public static parse(source: string): Promise<Document> {
    return new Promise<Document>((resolve, reject) => {
      let parser = new DOMParser({
        errorHandler: {
          error: (e) => reject(e),
          fatalError: (e) => reject(e),
        },
      });
      resolve(parser.parseFromString(source, "text/xml"));
    });
  }

  public static parseFileSync(
    options: {
      path: fs.PathOrFileDescriptor;
      encoding?: BufferEncoding;
    },
    errorHandler?: (e: Error) => void
  ): Document | null {
    let parser = new DOMParser({
      errorHandler: {
        error: (e) => {
          if (errorHandler) errorHandler(e);
          else throw e;
        },
        fatalError: (e) => {
          if (errorHandler) errorHandler(e);
          else throw e;
        },
      },
    });
    let source = fs.readFileSync(options.path, options.encoding || "utf-8");
    let document = parser.parseFromString(source, "text/xml");
    return document;
  }

  public static parseFile(options: { path: fs.PathOrFileDescriptor; encoding?: null | undefined; flag?: string | undefined }): Promise<Document> {
    return new Promise<Document>((resolve, reject) => {
      let parser = new DOMParser({
        errorHandler: {
          error: (e) => reject(e),
          fatalError: (e) => reject(e),
        },
      });
      fs.readFile(options.path, options.encoding || "utf-8", (error, source) => {
        if (error) reject(error);
        else resolve(parser.parseFromString(source, "text/xml"));
      });
    });
  }

  static getChildElements(node: ChildNode): Array<Element> {
    let childElements: Array<Element> = new Array();

    for (let childIndex = 0; childIndex < node.childNodes.length; childIndex++) if (node.childNodes.item(childIndex).nodeType == 1) childElements.push(node.childNodes.item(childIndex) as Element);
    return childElements;
  }

  static getElementsAttributes(element: Element): Array<Attr> {
    let elementAttributes: Array<Attr> = new Array();
    for (let attributeIndex = 0; attributeIndex < element.attributes.length; attributeIndex++) {
      elementAttributes.push(element.attributes.item(attributeIndex)!);
    }
    return elementAttributes;
  }
}

export * from "./xml-document";
export * from "./xml-node";
/*
export default function parseDOMSync(source: string): Document {
  let parser = new DOMParser({
    errorHandler: {
      error: (e) => reject(e),
      fatalError: (e) => reject(e),
    },
  });
  let document = parser.parseFromString(source, "text/xml");
  return document ? resolve(document) : reject(new Error("Null DOM Document"));
}

export default function parseDOM(source: string): Promise<Document> {
  return new Promise<Document>((resolve, reject) => {
    let parser = new DOMParser({
      errorHandler: {
        error: (e) => reject(e),
        fatalError: (e) => reject(e),
      },
    });
    let document = parser.parseFromString(source, "text/xml");
    return document
      ? resolve(document)
      : reject(new Error("Null DOM Document"));
  });
}
*/
