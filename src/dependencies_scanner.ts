import { Provider } from "./injector";
import { PrxContainer } from "./injector/container";
import { Type } from "./injector/facade/type";
import { Module } from "./injector/module";
import { ModuleContainer } from "./injector/module_container";
import { ModuleMetaData } from "./interfaces/modules";
import { ModuleReflection, ModuleReflector } from "./reflector";

export class DependenciesScanner {

  
  scan(metatype: Type<any>, providers?: Array<Provider>): ModuleContainer {
    let container: ModuleContainer = new ModuleContainer(metatype);
    const module_reflection: ModuleReflection = new ModuleReflector(metatype).reflect();
    let module: Module = new Module(metatype);
    module.metatype;

    return container;
  }
}
