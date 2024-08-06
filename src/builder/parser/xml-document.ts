import { XMLElement } from "./xml-element";

export class XMLDocument {
  constructor(private domDocument: Document) {}

  createElement(tagName: string): XMLElement {
    return new XMLElement(this.domDocument.createElement(tagName));
  }

  documentElement(): XMLElement {
    return new XMLElement(this.domDocument.documentElement);
  }

  elementById(elementId: string): XMLElement | null {
    const el = this.domDocument.getElementById(elementId);
    return !!el ? new XMLElement(el) : null;
  }

  elementsByTagName(tagname: string): Array<XMLElement> {
    return Array.from(this.domDocument.getElementsByTagName(tagname), (e) => new XMLElement(e));
  }
}
