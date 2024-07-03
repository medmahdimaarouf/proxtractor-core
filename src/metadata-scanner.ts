import {
  ACTION_REFLECTOR_OPTIONS_KEY,
  ACTION_REFLECTOR_PROVIDERS_KEY,
  ACTION_REFLECTOR_SELECTOR_KEY,
  ActionMetaData,
  DATAPIPE_REFLECTOR_ACCUMULATORS_KEY,
  DATAPIPE_REFLECTOR_SELECTOR_KEY,
  DataPipeMetaData,
  MODULE_REFLECTION_DECLARATIONS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  MODULE_REFLECTION_IMPORTS_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  ModuleMetaData,
  TASK_REFLECTION_TEMPLATE_URL_KEY,
  TaskMetaData,
} from "@proxtractor/common";
import { Type } from "./injector/facade/type";

export class MetaDataScanner {
  scanModuleMetaData(target: Type<any>): ModuleMetaData {
    return {
      ctr: target,
      decalration: Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, target) || [],
      imports: Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, target) || [],
      exports: Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, target) || [],
      providers: Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, target) || [],
    };
  }

  scanActionMetaData(target: Type<any>): ActionMetaData {
    return {
      ctr: target,
      selector: Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, target),
      options: Reflect.getMetadata(ACTION_REFLECTOR_OPTIONS_KEY, target) || new Map(),
      providers: Reflect.getMetadata(ACTION_REFLECTOR_PROVIDERS_KEY, target) || [],
    };
  }

  scanDataPipeMetaData(target: Type<any>): DataPipeMetaData {
    return {
      ctr: target,
      selector: Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, target) || [],
      accumulators: Reflect.getMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, target) || new Map(),
    };
  }

  scanTaskMetaData(target: Type<any>): TaskMetaData {
    return {
      ctr: target,
      templateUrl: Reflect.getMetadata(TASK_REFLECTION_TEMPLATE_URL_KEY, target),
    };
  }
}
