import { ModuleWithProvider } from ".";
import {
  REFLECTOR_TYPE_KEY,
  DefaultReflector,
  MODULE_REFLECTION_ROUTES_KEY,
  MODULE_REFLECTION_ACTIONS_KEY,
  MODULE_REFLECTION_DATAPIPES_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  MODULE_REFLECTION_TASKS_KEY,
  MODULE_REFLECTION_IMPORTS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  ActionReflector,
  DataPipeReflector,
} from "../reflector";

//export const MODULE_DECORATOR_NAME_KEY = "module-name";
//export const MODULE_DECORATOR_DECLARATIONS_KEY = "module-declarations";
//export const MODULE_DECORATOR_INSTANCE_KEY = "instanceOf";
//export const MODULE_DECORATOR_IMPORTS_KEY = "module-imports";
//export const MODULE_DECORATOR_EXPORTS_KEY = "module-exports";
//export const MODULE_DECORATOR_DRIVER_KEY = 'module-driver';
//export const MODULE_DECORATOR_OPTIONS_KEY = "module-decorator-options";

export interface IModuleProvider {
  provider: any;
  useValue?: any;
}

export interface ModuleFactoryProvider extends IModuleProvider {
  useFactory: Function;
}

export interface ModuleValueProvider extends IModuleProvider {
  useValue: Function;
}

export interface PrxModuleDecoratorOptions {
  decalration?: Array<Function>;
  imports?: Array<Function | ModuleWithProvider<any>>;
  exports?: Array<Function>;
  providers?: Array<Function | ModuleValueProvider | ModuleFactoryProvider>;
  routes?: Array<{ path: string; task: Function }>;
}

export function PrxModule(options: PrxModuleDecoratorOptions) {
  return function (constructor: Function) {
    Reflect.defineMetadata(REFLECTOR_TYPE_KEY, "Module", constructor);
    let module_actions: Map<string, Function> = new Map();
    let module_datapipes: Map<string, Function> = new Map();
    let module_tasks: Array<Function> = new Array();
    let module_exports: Array<Function> = new Array();
    let module_imports: Array<Function | ModuleWithProvider<any>> = new Array();
    let module_providers: Array<Function> = new Array();
    options.decalration?.forEach((d) => {
      const type = new DefaultReflector(d).reflect().type;
      if (type == "Action") {
        const selector = new ActionReflector(d).reflect().selector;
        if (module_actions.has(selector) || module_datapipes.has(selector))
          throw new Error(
            `dupliacted  ${d.name} selector '${selector}' in ${constructor.name}`
          );
        else module_actions.set(selector, d);
      } else if (type == "DataPipe") {
        const selector = new DataPipeReflector(d).reflect().selector;
        if (module_actions.has(selector) || module_datapipes.has(selector))
          throw new Error(
            `dupliacted  ${d.name} selector '${selector}' in ${constructor.name}`
          );
        module_datapipes.set(selector, d);
      } else if (type == "Task") module_tasks.push(d);
      else
        throw Error(
          `Unknown declration ${d.constructor.name} in module ${constructor.name}`
        );
    });
    options.imports?.forEach((i) => {
      if (typeof i == "function") {
        if (new DefaultReflector(i).reflect().type == "Module") {
          if (module_imports.find((m) => m === i))
            throw new Error(
              `Duplicated module import ${i.name} in ${constructor.name}`
            );
          else
           module_imports.push(i);
        } else
          throw new Error(
            `Unknown import class ${i.constructor.name} in ${constructor.name} module `
          );
      } else {
        module_imports.push(i as ModuleWithProvider<any>);
      }
    });
    options.exports?.forEach((e) => {
      const type = new DefaultReflector(e).reflect().type;
      if (type == "Module") {
        if (
          module_imports.find(
            (x) => e == x || (x as ModuleWithProvider<any>).module == e
          )
        )
          module_exports.push(e);
        else throw new Error(`Module ${e.constructor.name} is not imported `);
      } else if (type == "Action") {
        const selector = new ActionReflector(e).reflect().selector;
        if (module_actions.has(selector)) module_exports.push(e);
        else
          throw new Error(
            `Action ${e.constructor.name} is not declared in ${constructor.name}`
          );
      } else if (type == "DataPipe") {
        const selector = new DataPipeReflector(e).reflect().selector;
        if (module_datapipes.has(selector)) module_exports.push(e);
        else
          throw new Error(
            `DataPipe ${e.constructor.name} is not declared in ${constructor.name}`
          );
      } else if (type == "Task") {
        if (module_tasks.find((x) => e == x)) module_exports.push(e);
        else
          throw new Error(
            `Task ${e.constructor.name} is not declared in ${constructor.name}`
          );
      } else if (type == "Provider") {
        if (module_providers.find((x) => e == x)) module_exports.push(e);
        else
          throw new Error(
            `Provider ${e.constructor.name} is not declared in ${constructor.name}`
          );
      } else
        throw new Error(
          `Unknown export for ${e.constructor.name} in ${constructor.name}`
        );
    });

    options.providers?.forEach((p) => {
      if (typeof p == "function") {
        if (new DefaultReflector(p).reflect().type == "Provider") {
          this.module_providers.push(p);
        }
      } else this.module_providers.push(p);
    });

    Reflect.defineMetadata(
      MODULE_REFLECTION_PROVIDERS_KEY,
      module_providers,
      constructor
    );
    Reflect.defineMetadata(
      MODULE_REFLECTION_ACTIONS_KEY,
      module_actions,
      constructor
    );
    Reflect.defineMetadata(
      MODULE_REFLECTION_DATAPIPES_KEY,
      module_datapipes,
      constructor
    );
    Reflect.defineMetadata(
      MODULE_REFLECTION_TASKS_KEY,
      module_tasks,
      constructor
    );
    Reflect.defineMetadata(MODULE_REFLECTION_ROUTES_KEY, {}, constructor);
    Reflect.defineMetadata(
      MODULE_REFLECTION_IMPORTS_KEY,
      module_imports,
      constructor
    );
    Reflect.defineMetadata(
      MODULE_REFLECTION_EXPORTS_KEY,
      module_exports,
      constructor
    );

    //Reflect.defineMetadata(MODULE_DECORATOR_OPTIONS_KEY, options, constructor);
    //Reflect.defineMetadata(MODULE_DECORATOR_DECLARATIONS_KEY, options.decalration, constructor);
    //Reflect.defineMetadata(MODULE_DECORATOR_IMPORTS_KEY, options.imports, constructor);
    //Reflect.defineMetadata(MODULE_DECORATOR_EXPORTS_KEY, options.exports, constructor);
    //Reflect.defineMetadata(MODULE_DECORATOR_DRIVER_KEY, options.driver, constructor);
  };
}
