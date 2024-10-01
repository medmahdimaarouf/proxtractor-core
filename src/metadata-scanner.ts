import {
  Action,
  ACTION_REFLECTOR_OPTIONS_KEY,
  ACTION_REFLECTOR_PROVIDERS_KEY,
  ACTION_REFLECTOR_SELECTOR_KEY,
  ACTION_WATERMARK,
  ActionMetaData,
  DATAPIPE_REFLECTOR_ACCESSOR_KEY,
  DATAPIPE_REFLECTOR_ACCUMULATORS_KEY,
  DATAPIPE_REFLECTOR_SELECTOR_KEY,
  DataPipeMetaData,
  INJECT_CONSTRCUTOR_DEPENDENCY_KEY,
  INJECT_PROPERTY_DEPENDENCY_KEY,
  INJECTABLE_REFLECTION_PROVIDER_HOST_KEY,
  INJECTABLE_WATERMARK,
  InjectableMetaData,
  MODULE_REFLECTION_DECLARATIONS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  MODULE_REFLECTION_IMPORTS_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  MODULE_REFLECTION_ROUTES_KEY,
  MODULE_WATERMARK,
  ModuleMetaData,
  PIPE_WATERMARK,
  Provider,
  REFLECTOR_TYPE_KEY,
  TASK_REFLECTION_TEMPLATE_URL_KEY,
  TASK_WATERMARK,
  TaskMetaData,
  Type,
} from "@proxtractor/common";
import { ModuleDefinition } from "./interfaces";

export class MetaDataScanner {
  public scanModuleMetaData(target: Type<any>): ModuleMetaData {
    return {
      type: "module",
      ctr: target,
      decalration: Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, target) || [],
      imports: Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, target) || [],
      exports: Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, target) || [],
      providers: Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, target) || [],
      routes: Reflect.getMetadata(MODULE_REFLECTION_ROUTES_KEY, target) || [],
    };
  }

  public scanActionMetaData(target: Type<any>): ActionMetaData {
    return {
      type: "action",
      ctr: target,
      selector: Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, target),
      options: Reflect.getOwnMetadata(ACTION_REFLECTOR_OPTIONS_KEY, target) || Reflect.getOwnMetadata(ACTION_REFLECTOR_OPTIONS_KEY, Action),
      providers: Reflect.getMetadata(ACTION_REFLECTOR_PROVIDERS_KEY, target) || [],
    };
  }

  public scanDataPipeMetaData(target: Type<any>): DataPipeMetaData {
    return {
      type: "datapipe",
      ctr: target,
      options: Reflect.getOwnMetadata(ACTION_REFLECTOR_OPTIONS_KEY, target) || Reflect.getOwnMetadata(ACTION_REFLECTOR_OPTIONS_KEY, Action),
      selector: Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, target) || [],
      accumulators: Reflect.getMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, target) || new Map(),
      accessorKey: Reflect.getMetadata(DATAPIPE_REFLECTOR_ACCESSOR_KEY, target) || false
    };
  }

  public scanTaskMetaData(target: Type<any>): TaskMetaData {
    return {
      type: "task",
      ctr: target,
      template: Reflect.getMetadata(TASK_REFLECTION_TEMPLATE_URL_KEY, target),
    };
  }

  scanInjectableMetaData(target: Type<any>): InjectableMetaData {
    return {
      type: "injectable",
      ctr: target,
      host: Reflect.getMetadata(INJECTABLE_REFLECTION_PROVIDER_HOST_KEY, target),
      injects: {
        constructor: Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, target) || new Map(),
        properties: Reflect.getMetadata(INJECT_PROPERTY_DEPENDENCY_KEY, target) || new Map(),
      },
    };
  }

  public isTask(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == TASK_WATERMARK;
  }

  public isAction(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == ACTION_WATERMARK;
  }

  public isModule(module: ModuleDefinition): module is Type<any> {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, module) == MODULE_WATERMARK;
  }

  public isInjectable(metatype: Provider): metatype is Type<any> {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == INJECTABLE_WATERMARK;
  }

  public isDataPipe(metatype: Type<any>): boolean {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == PIPE_WATERMARK;
  }
}
