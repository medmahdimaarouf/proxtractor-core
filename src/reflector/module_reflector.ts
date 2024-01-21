import { Reflection, Reflector } from "./reflector";
import { MODULE_REFLECTION_ACTIONS_KEY, MODULE_REFLECTION_DATAPIPES_KEY, MODULE_REFLECTION_EXPORTS_KEY, MODULE_REFLECTION_IMPORTS_KEY, MODULE_REFLECTION_PROVIDERS_KEY, MODULE_REFLECTION_ROUTES_KEY, MODULE_REFLECTION_TASKS_KEY } from "../constants";
import { Provider } from "../di";
import { ModuleWithProviders } from "../decorators";

export interface ModuleReflection extends Reflection {
  tasks: Array<Function>;
  actions: Map<string, Function>;
  datapipes: Map<string, Function>;
  providers: Array<Function | Provider>;
  imports: Array<Function | ModuleWithProviders<any>>;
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
      actions: Reflect.getMetadata(MODULE_REFLECTION_ACTIONS_KEY, this.target) || [],
      datapipes: Reflect.getMetadata(MODULE_REFLECTION_DATAPIPES_KEY, this.target) || [],
      tasks: Reflect.getMetadata(MODULE_REFLECTION_TASKS_KEY, this.target) || [],
      providers: Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, this.target) || [],
      routes: Reflect.getMetadata(MODULE_REFLECTION_ROUTES_KEY, this.target) || [],
      exports: Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, this.target) || [],
      imports: Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, this.target) || [],
    };
  }
}
