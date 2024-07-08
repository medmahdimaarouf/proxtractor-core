import {
  ACTION_REFLECTOR_SELECTOR_KEY,
  ACTION_WATERMARK,
  ActionMetaData,
  DATAPIPE_REFLECTOR_SELECTOR_KEY,
  DataPipeMetaData,
  INJECTABLE_WATERMARK,
  MODULE_REFLECTION_DECLARATIONS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  MODULE_REFLECTION_IMPORTS_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  MODULE_WATERMARK,
  ModuleMetaData,
  ModuleWithProviders,
  PIPE_WATERMARK,
  Provider,
  REFLECTOR_TYPE_KEY,
  TASK_WATERMARK,
  TaskMetaData,
  Type,
} from "@proxtractor/common";
import { isString } from "class-validator";
import { InvalidModuleExportException, InvalidProviderException, UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { PrxContainer } from "./injector/container";
import { Module } from "./injector/module";
import { ModuleDefinition } from "./interfaces/modules/module-definition.interface";
import { MetaDataScanner } from "./metadata-scanner";
import { isSymbol } from "./utils/shared.utils";

export class DependenciesScanner {
  constructor(private container: PrxContainer, private metaDataScanner: MetaDataScanner) {}

  async scan(moduleDef: Type<any>) {
    await this.scanForModules(moduleDef);
    await this.scanModulesImports(moduleDef);
    //await this.scanModulesExports(moduleDef);
  }

  async scanModulesExports(moduleDef: Type<any>) {
    throw new Error("Method not implemented.");
  }

  public async scanModulesImports(moduleDef: Type<any>) {
    const moduleRef: Module = this.container.getModule(moduleDef);
    const imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, moduleDef) || [];
    for (const importedModuleDef of imports) {
      const module: Module = this.isModuleWithProviders(importedModuleDef) ? this.container.addModuleWithProviders(importedModuleDef) : this.container.getModule(importedModuleDef);
      moduleRef.addImport(module);
    }
    moduleRef.status = 'completed'
  }

  public async scanForModules(moduleDef: ModuleDefinition) {
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }

    const metatype = this.isModuleWithProviders(moduleDef) ? moduleDef.module : moduleDef;
    const { inserted: inserted, module: module } = this.container.insertModule(metatype);
    if (!inserted) return module;
    const imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, module.metatype) || [];
    for await (const importedModuleDef of imports) {
      await this.scanForModules(importedModuleDef);
    }

    await this.scanModuleProviders(module);
    await this.scanModuleComponents(module);

    return module;
  }

  async scanModules(moduleDef: ModuleDefinition): Promise<Module> {
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }

    /*if (!this.isModule(moduleDef as Type<any>) || !this.isModuleWithProviders(moduleDef)) {
      throw new InvalidModuleException(moduleDef.toString());
    }*/
    const { module: module, inserted: inserted } = this.isModuleWithProviders(moduleDef) ? this.container.insertModuleWithProviders(moduleDef) : this.container.insertModule(moduleDef);

    if (!inserted) {
      //if (module.status == "pending") throw new InvalidModuleException(module.metatype.name);
      //else if (module.status == "partial") throw new InvalidModuleException(module.metatype.name);else
      return module;
    }
    const imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, module.metatype) || [];
    for await (const importedModuleDef of imports) {
      const importedModule: Module = await this.scanModules(importedModuleDef);
      module.addImport(importedModule);
    }

    this.scanModuleProviders(module);
    this.scanModuleComponents(module);
    this.scanModuleExports(module);
    module.status = "completed";
    return module;
  }

  scanModuleExports(module: Module) {
    const exports: Array<Type<any> | string | symbol> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module.metatype) || [];
    for (const moduleExport of exports) {
      if (isSymbol(moduleExport) || isString(moduleExport)) {
        if (!module.getProvider(moduleExport)) throw new InvalidModuleExportException(module.metatype.name, moduleExport.toString());
      } else if (this.isInjectable(moduleExport)) {
        if (!module.getInjectable(moduleExport)) throw new InvalidModuleExportException(module.metatype.name, moduleExport.toString());
      } else if (this.isModule(moduleExport)) {
        if (!module.getModuleImportByMetatype(moduleExport)) throw new InvalidModuleExportException(module.metatype.name, moduleExport);
      } else module.exports.add(moduleExport);
    }
  }

  scanModuleComponents(moduleRef: Module) {
    const declarations: Array<Type<any>> = Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, moduleRef.metatype) || [];
    declarations.forEach((declaration) => {
      if (this.isDataPipe(declaration)) {
        moduleRef.addDataPipe(Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, declaration), declaration);
        //this.container.insertDataPipeToModule(declaration, moduleRef);}
      } else if (this.isAction(declaration)) {
        moduleRef.addAction(Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, declaration), declaration);
        // this.container.insertActionToModule(declaration, moduleRef);
      } else if (this.isTask(declaration)) {
        moduleRef.addTask(declaration);
        //this.container.insertTaskToModule(declaration, moduleRef);
      } else throw new UnknownClassInModuleException(moduleRef.metatype.name, declaration.name);
    });
  }

  scanModuleProviders(module: Module) {
    const providers: Array<Provider> = Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, module.metatype) || [];
    for (const provider of providers) {
      if (this.isInjectable(provider)) module.addInjectable(provider);
      else if (this.isProvider(provider)) module.addProvider(provider);
      else throw new InvalidProviderException(provider);
    }
  }

  createInstances(module: any) {
    //throw new Error("Method not implemented.");
  }
  private isProvider(provider: Provider): provider is Provider {
    return !!(provider as any).provide;
  }

  private isTask(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == TASK_WATERMARK;
  }

  private isAction(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == ACTION_WATERMARK;
  }

  private isModule(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == MODULE_WATERMARK;
  }

  private isInjectable(metatype: Provider): metatype is Type<any> {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == INJECTABLE_WATERMARK;
  }

  private isDataPipe(metatype: Type<any>): boolean {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == PIPE_WATERMARK;
  }
  private isModuleWithProviders(module: ModuleDefinition): module is ModuleWithProviders {
    return module && !!(module as ModuleWithProviders).module;
  }

  private isPromiseDynamicModule(obj: ModuleDefinition): obj is Promise<ModuleWithProviders> {
    return obj instanceof Promise;
  }

  private scanModuleMetaData(module: Type<any>): ModuleMetaData {
    return this.metaDataScanner.scanModuleMetaData(module);
  }

  private scanActionMetaData(action: Type<any>): ActionMetaData {
    return this.metaDataScanner.scanActionMetaData(action);
  }

  private scanDataPipeMetaData(action: Type<any>): DataPipeMetaData {
    return this.metaDataScanner.scanDataPipeMetaData(action);
  }

  private scanTaskMetaData(action: Type<any>): TaskMetaData {
    return this.metaDataScanner.scanTaskMetaData(action);
  }
}

/*

async scanModule(moduleDef: ModuleDefinition, providers?: Array<Provider>): Promise<Module> {
    let moduleRef!: Type<any>;
    let dynamicModuleProviders: Array<Provider> = [];
    if (this.isDynamicModule(moduleDef)) {
      moduleRef = (moduleDef as DynamicModule).module;
      dynamicModuleProviders = (moduleDef as DynamicModule).providers || [];
    } else if (this.isPromiseDynamicModule(moduleDef)) {
      let dynamicModuleResolve: DynamicModule = await (moduleDef as Promise<DynamicModule>);
      moduleRef = dynamicModuleResolve.module;
      dynamicModuleProviders = dynamicModuleResolve.providers || [];
    } else {
      moduleRef = moduleDef;
    }

    if (!moduleDef || !this.isModule(moduleDef as Type<any>)) {
      throw new InvalidModuleException(moduleDef ? (moduleDef as Type<any>).name : "Unknown");
    }

    const { module: module, token: token } = dynamicModuleProviders.length ? this.container.insertModule(moduleRef) : this.container.insertDynamicModule(moduleRef);

    this.scanModuleProviders(moduleRef, dynamicModuleProviders, token);
    this.scanModuleImports(moduleRef, token);
    //this.scanModuleExports(moduleRef, token);
    module.status = "completed";
    return module;
  }

  */
