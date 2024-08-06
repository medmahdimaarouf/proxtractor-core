import { ActionMetaData, ActionOptionMetaData, ReflectiveMetaData, TaskMetaData } from "@proxtractor/common";
import * as fs from "fs";
import { InjectionToken } from "../injector";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { TaskMetaDataTypes, TaskPlaybook, TaskPlaybookNode, TaskPlaybookNodeArg, TaskTemplate, TaskTemplateMetaData } from "./interfaces";
import { ObjectSerializer } from "./object-serializer";
import { XMLDocument, XMLParser } from "./parser";
import { XMLElement } from "./parser/xml-element";

export class TaskBuilder {
  constructor(private module: Module) {}

  buildTasks<T>(complete: (template: Map<InjectionToken, TaskTemplate>) => T, errorHandler: (error: Error) => void): T {
    const templates: Map<InjectionToken, TaskTemplate> = new Map();
    for (const [token, taskContainer] of this.module.tasks) {
      this.build(
        taskContainer.metadata as TaskMetaData,
        (template) => {
          templates.set(token, template);
        },
        (error) => errorHandler(error)
      );
    }
    return complete(templates);
  }

  build<T>(metadata: TaskMetaData, success: (template: TaskTemplate) => T, errorHandler: (error: Error) => void): T | undefined {
    const template: TaskTemplate = {
      playbook: new Set(),
      metadata: new Map(),
    };

    const errors: Array<Error> = new Array();

    const internalErrorHandler = (error: Error) => {
      errors.push(error);
    };

    const document: XMLDocument | undefined = XMLParser.parseFileSync({ path: metadata.template, encoding: "utf-8" }, internalErrorHandler);

    if (document && this.validateTemplateStructure(document, internalErrorHandler)) {
      template.metadata = this.buildTemplateMetaData(document.documentElement(), internalErrorHandler);
      template.playbook = this.buildTemplatePlaybook(document.documentElement(), internalErrorHandler);
    }

    if (!errors.length) return success(template);
    else errors.forEach((e) => errorHandler(e));
  }

  buildTemplateMetaData(root: XMLElement, errorHandler: (error: Error) => void): TaskTemplateMetaData {
    let templateMetaData: TaskTemplateMetaData = new TaskTemplateMetaData();
    let metdataElement = root.elementsByTagName("metadata").at(0);
    if (!metdataElement) {
      errorHandler(new Error(`Meta data tag not found !`));
      return templateMetaData;
    }
    for (let metatag of metdataElement.children()) {
      if (metatag.tagName() != "meta") {
        errorHandler(new Error(`unknown metadata tag name '${metatag.tagName}'`));
        return templateMetaData;
      }
      const metaTagType: string | null | undefined = metatag.getAttribute("type");

      if (!metaTagType) {
        errorHandler(new Error(`Task metadata child missing type attribute value or not found`));
        return templateMetaData;
      }
      switch (metaTagType as TaskMetaDataTypes) {
        case "description":
          templateMetaData.set("description", metatag.text());
          break;
        case "image":
          templateMetaData.set("image", metatag.text());
          break;
        case "title":
          templateMetaData.set("title", metatag.text());
          break;
        case "version":
          templateMetaData.set("version", metatag.text());
          break;
        default:
          errorHandler(new Error(`Unknown task metadata child tag '${metaTagType}' !`));
      }
    }
    return templateMetaData;
  }

  buildTemplatePlaybook(root: XMLElement, errorHandler: (error: Error) => void): TaskPlaybook {
    const taskPlaybook: TaskPlaybook = new TaskPlaybook();
    const playbookRootElement = root.elementsByTagName("playbook").at(0);
    if (!playbookRootElement) {
      errorHandler(new Error(`Task template missing 'playbook' tag `));
      return taskPlaybook;
    }
    for (const node of playbookRootElement.children() || []) {
      this.buildPlaybookNode(
        node,
        (playbookNode) => {
          taskPlaybook.add(playbookNode);
        },
        errorHandler
      );
    }
    return taskPlaybook;
  }

  buildPlaybookNode(node: XMLElement, success: (node: TaskPlaybookNode) => void, errorHandler: (error: Error) => void): void {
    const selector: string = node.tagName();
    const id: string | undefined = node.getAttribute("id") || undefined;
    const dependency: ClassDependencyContainer | undefined = this.module.getAction(selector) || this.module.dataPipes.get(selector);

    if (!dependency) {
      errorHandler(new Error(`Could not find task action/pipe in module ${this.module.name} with selector ${selector}`));
      return;
    }
    const scope: Set<TaskPlaybookNode> = new Set();
    for (const child of node.children()) {
      this.buildPlaybookNode(
        child,
        (childNode) => {
          scope.add(childNode);
        },
        errorHandler
      );
    }

    success({
      id: id,
      metadata: dependency.metadata,
      injector: dependency.injector,
      children: scope,
      bindings: this.buildTemplateNodeBindings({ node: node, metadata: dependency.metadata }, errorHandler),
      type: dependency.metadata.type as "datapipe" | "action",
    });
  }

  buildTemplateNodeBindings(params: { node: XMLElement; metadata: ReflectiveMetaData }, errorHandler: (error: Error) => void) {
    const { node, metadata } = params;
    const bindings: Map<string, TaskPlaybookNodeArg<any>> = new Map();

    if (metadata.type == "action") {
      for (const [name, arg] of node.attributes()) {
        const optionMetaData: ActionOptionMetaData | undefined = Array.from((metadata as ActionMetaData).options.values()).find((e) => e.name.trim() == name.trim());
        if (!optionMetaData) errorHandler(Error(`Could not bind option '${name}' to ${metadata.ctr.name} [${(metadata as ActionMetaData).selector}], option is not not decorated in ${metadata.ctr.name}`));
        else {
          try {
            bindings.set(name, {
              name: optionMetaData.name,
              value: ObjectSerializer.serialize(arg,optionMetaData.propertyType),
              required: optionMetaData.required,
              property: optionMetaData.property,
            });
          } catch (e) {
            errorHandler(new Error(`Enable to bind option '${optionMetaData.name}' for property ${optionMetaData.property} , the value '${arg}' is not serializable to the type ${optionMetaData.propertyType.name || optionMetaData.propertyType}`));
          }
        }
      }

      for (const [propertyKey, option] of (metadata as ActionMetaData).options) {
        if (!bindings.has(option.name) && option.required) {
          if (option.default) bindings.set(propertyKey.toString(), option.default);
          else errorHandler(new Error(`The option '${option.name}' is required for '${metadata.ctr.name}'[${(metadata as ActionMetaData).selector}]`));
        }
      }
    }

    if (metadata.type == "datapipe") {
    }
    return bindings;
  }

  validateTemplateStructure(document: XMLDocument, errorHandler: (error: Error) => void): boolean {
    let issues: Array<Error | undefined> = [];
    try {
      issues.push(document.documentElement().tagName().toLocaleLowerCase() != "task" ? new Error(`Task template root element name invalid !`) : undefined);
      issues.push(document.documentElement().elementsByTagName("metadata").length == 0 ? new Error(`Template meta data tag is not optional !`) : undefined);
      issues.push(document.documentElement().elementsByTagName("metadata").length > 1 ? new Error(`Multi template meta data tag found !`) : undefined);
      issues.push(document.documentElement().elementsByTagName("playbook").length == 0 ? new Error(`Template 'playbook' tag is not optional !`) : undefined);
      issues.push(document.documentElement().elementsByTagName("playbook").length > 1 ? new Error(`Multi template 'playbook' tag found !`) : undefined);
    } finally {
      issues.forEach((e) => !!e && errorHandler(e));
      return issues.every((e) => !e);
    }
  }

  getTemplateFileContent(fileName: string): string {
    if (fs.existsSync(fileName)) return fs.readFileSync(fileName, { encoding: "utf-8", flag: "r" });
    else throw new Error(`Enable to read task template file with path ${fileName} : File not exists`);
  }
}
