export class XMLNode {
    name: string;
    value: string;
    attributes: { [key: string]: string };
    children: XMLNode[];

    constructor(name: string, value: string = '') {
        this.name = name;
        this.value = value;
        this.attributes = {};
        this.children = [];
    }

    addChild(node: XMLNode) {
        this.children.push(node);
    }

    setAttribute(name: string, value: string) {
        this.attributes[name] = value;
    }

    getAttribute(name: string): string {
        return this.attributes[name];
    }
}