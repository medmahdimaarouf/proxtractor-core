import XMLParser from "./xml";

export class TaskScriptParseNode {
  selector: string;
  args: Map<string, string> = new Map();
  constructor(selector: string) {
    this.selector = selector;
  }
  hasArg(argName: string): boolean {
    return this.args.has(argName);
  }
  getArg(argName: string): string | null {
    return this.args.get(argName) || null;
  }

  commitArg(argName: string, argValue: string): void {
    if (this.hasArg(argName)) throw new Error(`Duplicated argument`);
    else this.args.set(argName, argValue);
  }
}

export class TaskScriptTreeParse extends TaskScriptParseNode {
  nodes: Array<TaskScriptParseNode> = new Array();
  constructor(selector: string) {
    super(selector);
  }
  isEmpty(): boolean {
    return this.nodes.length == 0;
  }

  commitNode(instruction: TaskScriptParseNode): void {
    this.nodes.push(instruction);
  }
}
export class TaskTemplateParse {
  title: string;
  description: string;
  version: string;
  script: TaskScriptTreeParse;
}

export class TaskTemplateParser {
  /*
  static parse(options: {
    templatePath: string;
    encoding?: BufferEncoding;
  },callBack: (
    taskTemplateParse: TaskTemplateParse | null,
    error: Error | null
  ) => void): void {
    let parse: TaskTemplateParse;
    process.nextTick(() => {
      this.parseSync(options, (taskTemplateParse, error) => {
        if (error);
        ;
        if (taskTemplateParse) parse = taskTemplateParse;
      });
    });
    return parse!;
  }
*/
  static parseSync(options: { templatePath: string; encoding?: BufferEncoding }): TaskTemplateParse {
    const taskTemplateParse: TaskTemplateParse = new TaskTemplateParse();
    const document: Document = XMLParser.parseFileSync({ path: options.templatePath, encoding: "utf-8" })!;
    taskTemplateParse.description = this.getDescription(document)!;
    taskTemplateParse.title = this.getTitle(document)!;
    taskTemplateParse.version = this.getVersion(document)!;
    const taskScriptNode = document.documentElement.getElementsByTagName("start").item(0)!;
    taskTemplateParse.script = this.parseTaskScript(taskScriptNode) as TaskScriptTreeParse;
    return taskTemplateParse;
  }

  private static getTitle(document: Document): string | null {
    if (document.documentElement.getElementsByTagName("title").length) {
      return document.documentElement.getElementsByTagName("title").item(0)!.textContent?.trim() || null;
    } else return null;
  }
  private static getDescription(document: Document): string | null {
    if (document.documentElement.getElementsByTagName("description").length) return document.documentElement.getElementsByTagName("description").item(0)?.textContent?.trim() || null;
    else return null;
  }

  private static getVersion(document: Document): string | null {
    if (document.documentElement.getElementsByTagName("version").length) return document.documentElement.getElementsByTagName("version").item(0)?.textContent?.trim() || null;
    else return null;
  }

  private static parseTaskScript(taskScriptNodeElement: Element): TaskScriptParseNode {
    const childElements = XMLParser.getChildElements(taskScriptNodeElement);
    let taskScriptNode: TaskScriptParseNode = childElements.length ? new TaskScriptTreeParse(taskScriptNodeElement.nodeName.trim()) : new TaskScriptParseNode(taskScriptNodeElement.nodeName.trim());
    const taskScriptNodeAttributes = XMLParser.getElementsAttributes(taskScriptNodeElement);
    taskScriptNodeAttributes.forEach((taskScriptNodeAttribute) => taskScriptNode.commitArg(taskScriptNodeAttribute.nodeName.trim(), taskScriptNodeAttribute.nodeValue!.trim()));

    if (taskScriptNode instanceof TaskScriptTreeParse) childElements.forEach((scriptNode: Element) => (taskScriptNode as TaskScriptTreeParse).commitNode(this.parseTaskScript(scriptNode)));

    return taskScriptNode;
  }
}

/*

parse template


*/