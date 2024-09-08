import { ActionMetaData, ActionOptionMetaData, DataSet, DataSetAdapter, ReflectiveMetaData, TaskMetaData } from "@proxtractor/common";
import * as fs from "fs";
import { InjectionToken, Injector, ReflectiveInjector } from "../injector";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { TaskMetaDataTypes, TaskPlaybook, TaskPlaybookNode, TaskPlaybookNodeArg, TaskTemplate, TaskTemplateMetaData } from "./interfaces";
import { ObjectSerializer } from "./object-serializer";
import { XMLDocument, XMLParser } from "./parser";
import { XMLElement } from "./parser/xml-element";
import { uid } from "uid";
import { NULL_INJECTOR, NullInjector } from "src/injector/injector";
import { TaskDataSetAdapter } from "./interfaces/task-dataset-adapter.interface";

const PLAYBOOK_NODE_DATAPIPE_TARGETING_KEY = "data-pipe";
const PLAYBOOK_NODE_DATAPIPE_ACCESSOR_VALUE_KEY = "data-pipe-accessor";
const PLAYBOOK_NODE_LOG_ON_ERROR_KEY = "log-on-error";
const PLAYBOOK_NODE_LOG_ON_SUCCESS_KEY = "log-on-success";

const PLAYBOOK_NODE_ID_KEY = "id";

const INTERNAL_MAPPING_KEYS = [PLAYBOOK_NODE_ID_KEY, PLAYBOOK_NODE_DATAPIPE_TARGETING_KEY, PLAYBOOK_NODE_DATAPIPE_ACCESSOR_VALUE_KEY, PLAYBOOK_NODE_LOG_ON_ERROR_KEY, PLAYBOOK_NODE_LOG_ON_SUCCESS_KEY];

const IS_INTERNAL_MAPPING_KEY = (key: string) => INTERNAL_MAPPING_KEYS.includes(key.toLocaleLowerCase().trim());
const IS_INTERNAL_MAPPING_KEYS = (keys: Array<string>) => keys.every(IS_INTERNAL_MAPPING_KEY);
const HAS_INTERNAL_MAPPING_KEY = (keys: Array<string>) => keys.some(IS_INTERNAL_MAPPING_KEY);

export class TaskBuilder {
  constructor(private hostModule: Module) { }
  build<T>(metadata: TaskMetaData, success: (template: TaskTemplate) => T, errorHandler: (error: Error) => void): T | undefined {
    const errors: Array<Error> = new Array();

    const internalErrorHandler = (error: Error) => {
      errors.push(error);
    };

    const document: XMLDocument | undefined = XMLParser.parseFileSync({ path: metadata.template, encoding: "utf-8" }, internalErrorHandler);
    if (document) {
      const dataSetAdapterInjector: Injector<ClassDependencyContainer> | NullInjector = this.hostModule.getInjector(DataSetAdapter);
      const dataSetName: string | null = document.documentElement().getAttribute("dataset");
      const template: TaskTemplate = {
        path: metadata.template,
        datasetAdapter: this.buildDataSetAdapter(document, metadata, e => e, internalErrorHandler),
        bucket: document.documentElement().attributes().get("bucket"),
        playbook: new TaskPlaybook(),
        metadata: new Map(),
      };

      if (document && this.validateTemplateStructure(document, internalErrorHandler)) {
        template.metadata = this.buildTemplateMetaData(document.documentElement(), internalErrorHandler);
        template.playbook = this.buildTemplatePlaybook(document.documentElement(), internalErrorHandler);
      }

      if (!errors.length) return success(template);
    }

    errors.forEach((e) => errorHandler(e));
  }

  buildDataSetAdapter(document: XMLDocument, metadata: TaskMetaData, success: (template: TaskDataSetAdapter) => TaskDataSetAdapter, errorHandler: (error: Error) => void): TaskDataSetAdapter | undefined {
    const dataSetAdapterInjector: Injector<ClassDependencyContainer> | NullInjector = this.hostModule.getInjector(DataSetAdapter);
    const dataSetName: string | null = document.documentElement().getAttribute("dataset");
    if (dataSetName != null) {
      if (dataSetName.length == 0) errorHandler(new Error(`An empty dataset name was specified`));
      else if (dataSetAdapterInjector == NULL_INJECTOR) errorHandler(Error(`Null Injector for 'DataSetAdapter' required in '${metadata.ctr.name}' task template `))
      else return success({
        datasetName: dataSetName,
        injector: dataSetAdapterInjector
      })
    }

    return undefined;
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
        taskPlaybook,
        node,
        (playbookNode) => {
          taskPlaybook.add(playbookNode);
        },
        errorHandler
      );
    }
    return taskPlaybook;
  }

  buildPlaybookNode(playbook: TaskPlaybook, node: XMLElement, success: (node: TaskPlaybookNode) => void, errorHandler: (error: Error) => void, parent?: TaskPlaybookNode): void {
    const selector: string = node.tagName();
    const dependency: ClassDependencyContainer | undefined = this.hostModule.getAction(selector) || this.hostModule.getDataPipe(selector);
    if (!dependency) {
      errorHandler(new Error(`Could not find task action/pipe in module ${this.hostModule.name} with selector ${selector}`));
      return;
    }
    let playBookNode: TaskPlaybookNode = {
      id: node.getAttribute(PLAYBOOK_NODE_ID_KEY) || uid(4),
      parent: parent,
      pipe: node.hasAttribute(PLAYBOOK_NODE_DATAPIPE_ACCESSOR_VALUE_KEY) || node.hasAttribute(PLAYBOOK_NODE_DATAPIPE_TARGETING_KEY)
        ? {
          id: node.getAttribute(PLAYBOOK_NODE_DATAPIPE_TARGETING_KEY)!,
          accessor: node.getAttribute(PLAYBOOK_NODE_DATAPIPE_ACCESSOR_VALUE_KEY)!,
        }
        : undefined,
      dependency: dependency,
      children: new Set(),
      errorLog: node.getAttribute(PLAYBOOK_NODE_LOG_ON_ERROR_KEY) || undefined,
      successLog: node.getAttribute(PLAYBOOK_NODE_LOG_ON_SUCCESS_KEY) || undefined,
      bindings: this.buildTemplateNodeBindings({ node: node, metadata: dependency.metadata }, errorHandler),
      type: dependency.metadata.type as "datapipe" | "action",
    };
    if (node.children().length > 0)
      for (const child of node.children()) {
        this.buildPlaybookNode(
          playbook,
          child,
          (childNode) => {
            playBookNode.children.add(childNode);
          },
          errorHandler,
          playBookNode
        );
      }
    success(playBookNode);
  }

  buildTemplateNodeBindings(params: { node: XMLElement; metadata: ReflectiveMetaData }, errorHandler: (error: Error) => void) {
    const { node, metadata } = params;
    const bindings: Map<string, TaskPlaybookNodeArg<any>> = new Map();
    for (const [name, arg] of node.attributes()) {
      if (IS_INTERNAL_MAPPING_KEY(name)) continue;
      const optionMetaData: ActionOptionMetaData | undefined = Array.from((metadata as ActionMetaData).options.values()).find((e) => e.name.trim() == name.trim());
      if (!optionMetaData) errorHandler(Error(`Could not bind option '${name}' to ${metadata.ctr.name} [${(metadata as ActionMetaData).selector}], option is not not decorated in ${metadata.ctr.name}`));
      else {
        try {
          bindings.set(name, {
            property: optionMetaData.property,
            value: ObjectSerializer.serialize(arg, optionMetaData.propertyType)
          });
        } catch (e) {
          errorHandler(new Error(`Enable to bind option '${optionMetaData.name}' for property ${optionMetaData.property} , the value '${arg}' is not serializable to the type ${optionMetaData.propertyType.name || optionMetaData.propertyType}`));
        }
      }
    }
    // for for required options
    for (const [propertyKey, option] of (metadata as ActionMetaData).options) {
      if (!bindings.has(option.name) && option.required) {
        if (option.default) bindings.set(option.name, {
          property: propertyKey,
          value: option.default
        });
        else errorHandler(new Error(`The option '${option.name}' is required for '${metadata.ctr.name}'[${(metadata as ActionMetaData).selector}]`));
      }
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
