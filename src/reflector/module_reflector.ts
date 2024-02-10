import { Type } from "src/injector/facade/type";
import { MODULE_REFLECTION_DECLARATIONS_KEY, MODULE_REFLECTION_EXPORTS_KEY, MODULE_REFLECTION_IMPORTS_KEY, MODULE_REFLECTION_PROVIDERS_KEY } from "../constants";
import { ModuleMetaData } from "../interfaces/modules";

export class ModuleReflector {
  constructor(private target: Type<any>) {
  }
  reflect(): ModuleMetaData {
    return {
      decalration: Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, this.target) || [],
      providers: Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, this.target) || [],
      exports: Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, this.target) || [],
      imports: Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, this.target) || [],
    };
  }
}
