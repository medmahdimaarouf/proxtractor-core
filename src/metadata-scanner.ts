import {
  ACTION_REFLECTOR_OPTIONS_KEY,
  ACTION_REFLECTOR_PROVIDERS_KEY,
  ACTION_REFLECTOR_SELECTOR_KEY,
  DATAPIPE_REFLECTOR_ACCUMULATORS_KEY,
  DATAPIPE_REFLECTOR_SELECTOR_KEY,
  MODULE_REFLECTION_DECLARATIONS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  MODULE_REFLECTION_IMPORTS_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  TASK_REFLECTION_TEMPLATE_URL_KEY,
} from "@proxtractor/common";
import { ActionMetaData, ModuleMetaData, DataPipeMetaData, TaskMetaData } from "@proxtractor/common";

export class MetaDataScanner {
  scanModuleMetaData(target: Function): ModuleMetaData {
    return {
      decalration: Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, target) || [],
      imports: Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, target) || [],
      exports: Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, target) || [],
      providers: Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, target) || [],
    };
  }

  scanActionMetaData(target: Function): ActionMetaData {
    return {
      selector: Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, target),
      options: Reflect.getMetadata(ACTION_REFLECTOR_OPTIONS_KEY, target) || new Map(),
      providers: Reflect.getMetadata(ACTION_REFLECTOR_PROVIDERS_KEY, target) || [],
    };
  }

  scanDataPipeMetaData(target: Function): DataPipeMetaData {
    return {
      selector: Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, target) || [],
      accumulators: Reflect.getMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, target) || new Map(),
    };
  }

  scanTaskMetaData(target: Function): TaskMetaData {
    return {
      templateUrl: Reflect.getMetadata(TASK_REFLECTION_TEMPLATE_URL_KEY, target),
    };
  }

  //scanReflectorMetaData(target:Function):REFLECTOR
}
