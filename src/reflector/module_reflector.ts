import { Type } from "core/di/utils";

export const MODULE_REFLECTION_TASKS_KEY = "module-reflection-tasks";
export const MODULE_REFLECTION_ACTIONS_KEY = "module-reflection-actions";
export const MODULE_REFLECTION_DATAPIPES_KEY = "module-reflection-datapipes";
export const MODULE_REFLECTION_PROVIDERS_KEY = "module-reflection-providers";
export const MODULE_REFLECTION_ROUTES_KEY = "module-reflection-routes";
export const MODULE_REFLECTION_IMPORTS_KEY = "module-reflection-imports";
export const MODULE_REFLECTION_EXPORTS_KEY = "module-reflection-exports";

import {
  ModuleFactoryProvider,
  ModuleValueProvider,
  ModuleWithProvider,
  Reflection,
  Reflector,
} from "../../core";
export interface ModuleReflection extends Reflection {
  tasks: Array<Function>;
  actions: Map<string,Function>;
  datapipes: Map<string,Function>;
  providers: Array<Function | ModuleValueProvider | ModuleFactoryProvider>;
  imports: Array<Function | ModuleWithProvider<any>>;
  exports: Array<Function>;
  routes: Array<{ path: string; task: Function }>;
}
export class ModuleReflector extends Reflector<ModuleReflection> {
  constructor(target: Function) {
    super(target);
  }
  reflect(): ModuleReflection {
    return {
      type: "Module",
      actions:
        Reflect.getMetadata(MODULE_REFLECTION_ACTIONS_KEY, this.target) || [],
      datapipes:
        Reflect.getMetadata(MODULE_REFLECTION_DATAPIPES_KEY, this.target) || [],
      tasks:
        Reflect.getMetadata(MODULE_REFLECTION_TASKS_KEY, this.target) || [],
      providers:
        Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, this.target) || [],
      routes:
        Reflect.getMetadata(MODULE_REFLECTION_ROUTES_KEY, this.target) || [],
      exports:
        Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, this.target) || [],
      imports:
        Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, this.target) || [],
    };
  }
}
