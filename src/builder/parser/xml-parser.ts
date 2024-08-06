import { DOMParser } from "xmldom";
import * as fs from "fs";
import { XMLDocument } from "./xml-document";
export class XMLParser {
  public static parseSync(source: string, errorHandler?: (e: Error) => void): XMLDocument | null {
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
    const document: Document = parser.parseFromString(source, "text/xml");
    return new XMLDocument(document);
  }

  public static parse(source: string): Promise<XMLDocument> {
    return new Promise<XMLDocument>((resolve, reject) => {
      let parser = new DOMParser({
        errorHandler: {
          error: (e) => reject(e),
          fatalError: (e) => reject(e),
        },
      });
      resolve(new XMLDocument(parser.parseFromString(source, "text/xml")));
    });
  }

  public static parseFileSync(
    options: {
      path: fs.PathOrFileDescriptor;
      encoding?: BufferEncoding;
    },
    errorHandler?: (e: Error) => void
  ): XMLDocument | undefined {
    let parser = new DOMParser({
      errorHandler: {
        error: (e) => {
          if (errorHandler) errorHandler(new Error(e));
          else throw e;
        },
        fatalError: (e) => {
          if (errorHandler) errorHandler(new Error(e));
          else throw e;
        },
      },
    });
    let source = fs.readFileSync(options.path, options.encoding || "utf-8");
    let document = parser.parseFromString(source, "text/xml");
    return new XMLDocument(document);
  }

  public static parseFile(options: { path: fs.PathOrFileDescriptor; encoding?: null | undefined; flag?: string | undefined }): Promise<XMLDocument> {
    return new Promise<XMLDocument>((resolve, reject) => {
      let parser = new DOMParser({
        errorHandler: {
          error: (e) => reject(e),
          fatalError: (e) => reject(e),
        },
      });
      fs.readFile(options.path, options.encoding || "utf-8", (error, source) => {
        if (error) reject(error);
        else resolve(new XMLDocument(parser.parseFromString(source, "text/xml")));
      });
    });
  }
}
