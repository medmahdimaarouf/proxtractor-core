import { XMLNode } from "./xml-node";

class XMLDocument {
  private root: XMLNode | null;
  private docType: string | null;

  constructor(nameOrType: string | null = null) {
    this.root = null;
    this.docType = typeof nameOrType === "string" ? nameOrType : null;
  }

  createAttribute(name: string): XMLNode {
    return new XMLNode(name);
  }

  createAttributeNS(nsURI: string, qName: string): XMLNode {
    return new XMLNode(qName, nsURI);
  }

  createCDATASection(value: string): XMLNode {
    return new XMLNode("#cdata", value);
  }

  createComment(value: string): XMLNode {
    return new XMLNode("#comment", value);
  }

  createDocumentFragment(): XMLNode {
    return new XMLNode("#document-fragment");
  }

  createElement(tagName: string): XMLNode {
    return new XMLNode(tagName);
  }

  createElementNS(nsURI: string, qName: string): XMLNode {
    return new XMLNode(qName, nsURI);
  }

  createEntityReference(name: string): XMLNode {
    return new XMLNode(name);
  }

  createProcessingInstruction(target: string, data: string): XMLNode {
    return new XMLNode(target, data);
  }

  createTextNode(value: string): XMLNode {
    return new XMLNode("#text", value);
  }

  doctype(): string | null {
    return this.docType;
  }

  documentElement(): XMLNode | null {
    return this.root;
  }

  elementById(elementId: string): XMLNode | null {
    return this.findElementById(this.root, elementId);
  }

  elementsByTagName(tagname: string): XMLNode[] {
    return this.findElementsByTagName(this.root, tagname);
  }

  elementsByTagNameNS(nsURI: string, localName: string): XMLNode[] {
    return this.findElementsByTagNameNS(this.root, nsURI, localName);
  }

  importNode(importedNode: XMLNode, deep: boolean): XMLNode {
    return this.cloneNode(importedNode, deep);
  }

  setContent(data: string): void {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(data, "application/xml");
    //this.root = this.convertToXMLNode(xmlDoc.documentElement);
  }

  private findElementById(node: XMLNode | null, id: string): XMLNode | null {
    if (!node) return null;
    if (node.getAttribute("id") === id) return node;

    for (const child of node.children) {
      const found = this.findElementById(child, id);
      if (found) return found;
    }

    return null;
  }

  private findElementsByTagName(node: XMLNode | null, tagname: string): XMLNode[] {
    const result: XMLNode[] = [];
    if (!node) return result;

    if (node.name === tagname) result.push(node);

    for (const child of node.children) {
      result.push(...this.findElementsByTagName(child, tagname));
    }

    return result;
  }

  private findElementsByTagNameNS(node: XMLNode | null, nsURI: string, localName: string): XMLNode[] {
    const result: XMLNode[] = [];
    if (!node) return result;

    if (node.value === nsURI && node.name === localName) result.push(node);

    for (const child of node.children) {
      result.push(...this.findElementsByTagNameNS(child, nsURI, localName));
    }

    return result;
  }

  private cloneNode(node: XMLNode, deep: boolean): XMLNode {
    const newNode = new XMLNode(node.name, node.value);
    newNode.attributes = { ...node.attributes };

    if (deep) {
      for (const child of node.children) {
        newNode.addChild(this.cloneNode(child, true));
      }
    }

    return newNode;
  }

  /* private convertToXMLNode(domNode: XMLNode): XMLNode {
        const xmlNode = new XMLNode(domNode.nodeName, domNode.nodeValue || '');

        if (domNode.attributes) {
            for (let i = 0; i < domNode.attributes.length; i++) {
                const attr = domNode.attributes[i];
                xmlNode.setAttribute(attr.name, attr.value);
            }
        }

        for (let i = 0; i < domNode.childNodes.length; i++) {
            const childNode = domNode.childNodes[i];
            xmlNode.addChild(this.convertToXMLNode(childNode));
        }

        return xmlNode;
    }*/
}