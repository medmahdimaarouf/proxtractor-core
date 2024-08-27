export class XMLElement {
  constructor(private domElement: Element) {}

  tagName(): string {
    return this.domElement.tagName;
  }
  elementsByTagName(tagname: string): Array<XMLElement> {
    return Array.from(this.domElement.getElementsByTagName(tagname), (e) => new XMLElement(e));
  }

  children(): Array<XMLElement> {
    return Array.from(this.domElement.childNodes)
      .filter((child) => child.nodeType == 1)
      .map((e) => new XMLElement(e as Element));
  }

  at(index: number): XMLElement | null {
    return this.children().at(index) || null;
  }

  attributes(): Map<string, string> {
    return new Map(Array.from(this.domElement.attributes || [], (e) => [e.nodeName, e.textContent || ""]));
  }

  text(): string {
    return this.domElement.textContent || "";
  }

  hasAttribute(key: string): boolean {
    return this.attributes().has(key);
  }

  getAttribute(key: string): string | null {
    return this.hasAttribute(key) ? this.attributes().get(key)! : null;
  }
  hasAttributes(): boolean;
  hasAttributes(keys?: Array<string>): boolean;
  hasAttributes(keys?: Array<string>): boolean {
    const attributes = this.attributes();
    return keys ? keys.every((key) => attributes.has(key)) : attributes.size > 0;
  }

  hasChildren(): boolean {
    return this.children().length > 0;
  }

  outerString(): string {
    return this.domElement.outerHTML;
  }
}
