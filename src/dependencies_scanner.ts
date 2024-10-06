import { ForwardReference, MODULE_REFLECTION_DECLARATIONS_KEY, MODULE_REFLECTION_EXPORTS_KEY, MODULE_REFLECTION_IMPORTS_KEY, MODULE_REFLECTION_PROVIDERS_KEY, ModuleMetaData, ModuleWithProviders, Provider, Type } from "@proxtractor/common";
import { isString } from "class-validator";
import { InvalidModuleExportException, InvalidProviderException, UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { InjectionToken } from "./injector";
import { PrxContainer } from "./injector/container";
import { ClassDependencyContainer, DependencyContainer, ProviderDependencyContainer } from "./injector/instance-wrapper";
import { Module } from "./injector/module";
import { ModuleDefinition } from "./interfaces/module-definition.interface";
import { MetaDataScanner } from "./metadata-scanner";
import { isSymbol } from "./utils/shared.utils";

export class DependenciesScanner {
  private metaDataScanner: MetaDataScanner
  constructor(private container: PrxContainer) {
    this.metaDataScanner = new MetaDataScanner();
  }

  async scan(moduleDef: Type<any>) {
    await this.scanModules(moduleDef);
    await this.scanDependencies();
    this.exposeModuleExports(this.container.modules.values().next().value);
  }

  /**
   * Use prametre scope:Array<Type<any>> to this function and accumulate it for each call to detect circular import dedepndencies
   * @param moduleDef
   * @returns
   */
  public async scanModules(moduleDef: ModuleDefinition) {
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }

    const { inserted: inserted, module: module } = await this.addModule(moduleDef);

    if (!inserted) return module;
    const imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, module.metatype) || [];
    for await (const importedModuleDef of imports) {
      if (!importedModuleDef) throw new InvalidModuleExportException("underfined", module.metatype.name);
      const importedModule = await this.scanModules(importedModuleDef);
      module.addImport(importedModule);
    }
    return module;
  }

  public async scanModule(metdata: ModuleMetaData) {
    const { inserted: inserted, module: module } = await this.addModule(metdata.ctr);

    if (!inserted) return module;
    const imports: Array<ModuleDefinition> = metdata.imports || [];
    for await (const importedModuleDef of imports) {
      if (!importedModuleDef) throw new InvalidModuleExportException("undefined", module.metatype.name);
      const importedModule = await this.scanModules(importedModuleDef);
      module.addImport(importedModule);
    }
    return module;
  }

  async addModule(moduleDef: ModuleDefinition) {
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }

    if (this.isModuleWithProviders(moduleDef)) {
      return this.container.addModuleWithProviders(this.metaDataScanner.scanModuleMetaData(moduleDef.module), moduleDef.providers || [], moduleDef.global);
    } else return this.container.insertModule(this.metaDataScanner.scanModuleMetaData(this.isForwardReference(moduleDef) ? moduleDef.forwardRef() : moduleDef));
  }
  public async scanDependencies(modules?: Array<Module>) {
    if (!modules) modules = Array.from(this.container.modules.values()).concat(Array.from(this.container.globalModules.values()));
    for await (let module of modules) {
      await this.scanModuleProviders(module);
      await this.scanModuleComponents(module);
    }
  }

  public async bindScopes(module: Module): Promise<Array<DependencyContainer>> {
    const scopes: Array<DependencyContainer> = new Array();
    if (!module) module = this.container.modules.values().next().value;

    /*const imports: Array<Module> = Array.from(module?.imports.values()!);
    for await (let moduleImport of imports) {
      if (moduleImport.exposeStatus == "partial") {
        const exports: Array<Type<any> | string | symbol> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module!.metatype) || [];
        for (const _export of exports) {
          const _exportToken: InjectionToken | undefined = this.getExportToken(_export);
          if (!_exportToken) throw new Error(`An export item array ${_export.toString()} is not a valid module export`);
          if()
          if (isSymbol(moduleExport) || isString(moduleExport)) {
            if (!module!.getProvider(moduleExport)) throw new Error(`Invalid provider export ${moduleExport.toString()} , it is not found within the module ${module!.metatype.name}`);
          } else if (this.isInjectable(moduleExport)) {
            if (!module!.getInjectable(moduleExport)) throw new Error(`Invalid injectable export ${moduleExport.toString()} , it is not found within the module ${module!.metatype.name}`);
          } else if (this.isModule(moduleExport)) {
            if (!module!.getModuleImportByMetatype(moduleExport)) throw new Error(`Invalid module export ${moduleExport} , it is not found within the module ${module!.metatype.name}`);
          } else module!.exports.add(moduleExport);
        }
        await this.bindScopes(moduleImport);
      }
      moduleImport.exports.forEach((token) => {
        const dependencyContainer: DependencyContainer = moduleImport.get(token)!;
        if (this.isAction(dependencyContainer.dependency)) module?.actions.set(token, dependencyContainer);
        else if (this.isDataPipe(dependencyContainer.dependency)) module?.dataPipes.set(token, dependencyContainer);
        else if (this.isTask(dependencyContainer.dependency)) module?.tasks.set(token, dependencyContainer);
        else if (this.isInjectable(dependencyContainer.dependency)) module?.injectables.set(token, dependencyContainer);
        else if (this.isProvider(dependencyContainer.dependency)) module?.providers.set(token, dependencyContainer as ProviderDependencyContainer);
      });
    }*/

    module.exposeStatus = "completed";

    /* scopes.forEach(s=>{
      if(this.isAction(s.metaType))module?.actions.set(s.metaType,s);
      else if(this.isDataPipe(s.metaType))module?.dataPipes.set(s.metaType,s);
      else if(this.isTask(s.metaType))module?.tasks.set(s.metaType,s);
      else if(this.isInjectable(s.metaType))module?.injectables.set(s.metaType,s);
      else if(this.isProvider(s.metaType))module?.providers.set(s.metaType,s as any);
    })*/
    const exports: Array<Type<any> | string | symbol> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module!.metatype) || [];
    for (const moduleExport of exports) {
      if (isSymbol(moduleExport) || isString(moduleExport)) {
        if (!module!.getProvider(moduleExport)) throw new Error(`Invalid provider export ${moduleExport.toString()} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isInjectable(moduleExport)) {
        if (!module!.getInjectable(moduleExport)) throw new Error(`Invalid injectable export ${moduleExport.toString()} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isModule(moduleExport)) {
        if (!module!.getModuleImportByMetatype(moduleExport)) throw new Error(`Invalid module export ${moduleExport} , it is not found within the module ${module!.metatype.name}`);
      } else module!.exports.add(moduleExport);
    }

    return scopes;
  }

  exposeDependenciesExports(module: Module, scope: "local" | "public") {
    const exports: Array<Type<any> | string | symbol> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module.metatype) || [];
    for (const _export of exports) {
      const token: InjectionToken | undefined = this.getExportToken(_export);
      if (!token) throw new Error(`Invalid export item inside ${module.metatype.name} : ${_export.toString()}`);
      const container: DependencyContainer | undefined = module.get(token);
      if (container) module.exports.add(token);
      else if (scope == "public") throw new Error(`Export ${typeof _export == "string" ? _export : (_export as any).name} is not located from source module ${module.metatype.name}`);
    }
  }

  exposeModuleExports(module: Module) {
    for (const _import of module.imports.values()) {
      if (_import.exposeStatus == "partial") {
        this.exposeDependenciesExports(_import, "local");
        this.exposeModuleExports(_import);
      }
      if (!_import.isGlobal) this.applyModuleExports(module, _import);
    }
    this.exposeDependenciesExports(module, "public");
    module.exposeStatus = "completed";
  }

  scanModuleExports(module: Module) {
    const exports: Array<Type<any> | string | symbol> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module.metatype) || [];
    for (const _export of exports) {
      if (isSymbol(_export) || isString(_export)) {
        if (!module.getProvider(_export)) throw new InvalidModuleExportException(module.metatype.name, _export.toString());
      } else if (this.isInjectable(_export)) {
        if (!module.getInjectable(_export)) throw new InvalidModuleExportException(module.metatype.name, _export.toString());
      } else if (this.isModule(_export)) {
        if (!module.getModuleImportByMetatype(_export)) throw new InvalidModuleExportException(module.metatype.name, _export);
      } else module.exports.add(_export);
    }
  }

  private applyModuleExports(target: Module, source: Module) {
    source.exports.forEach((token) => {
      const dependencyContainer: DependencyContainer | undefined = source.get(token);

      if (!dependencyContainer) throw new Error(`Exported member "${(token as Type<any>).name || token.toString()} is not exists in module "${target.name}`);
      if (target.get(token)) throw new Error(`Duplicated exported member '${(token as Type<any>).name || token.toString()} to module ${target.name}'`);

      if (this.isAction(dependencyContainer.dependency)) target.actions.set(token, dependencyContainer as ClassDependencyContainer);
      else if (this.isDataPipe(dependencyContainer.dependency)) target.dataPipes.set(token, dependencyContainer as ClassDependencyContainer);
      else if (this.isInjectable(dependencyContainer.dependency)) target.injectables.set(token, dependencyContainer as ClassDependencyContainer);
      else if (this.isTask(dependencyContainer.dependency)) target.tasks.set(token, dependencyContainer as ClassDependencyContainer);
      else target.providers.set(token, dependencyContainer as ProviderDependencyContainer);
    });
  }

  private scanModuleComponents(moduleRef: Module) {
    const declarations: Array<Type<any>> = Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, moduleRef.metatype) || [];
    declarations.forEach((declaration) => {
      if (this.isDataPipe(declaration)) {
        moduleRef.addDataPipe(this.metaDataScanner.scanDataPipeMetaData(declaration));
        //this.container.insertDataPipeToModule(declaration, moduleRef);}
      } else if (this.isAction(declaration)) {
        moduleRef.addAction(this.metaDataScanner.scanActionMetaData(declaration));
        // this.container.insertActionToModule(declaration, moduleRef);
      } else if (this.isTask(declaration)) {
        moduleRef.addTask(this.metaDataScanner.scanTaskMetaData(declaration));
        //this.container.insertTaskToModule(declaration, moduleRef);
      } else throw new UnknownClassInModuleException(moduleRef.metatype.name, declaration.name);
    });
  }

  private scanModuleProviders(module: Module) {
    const providers: Array<Provider> = Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, module.metatype) || [];
    for (const provider of providers) {
      if (this.isInjectable(provider)) module.addInjectable(this.metaDataScanner.scanInjectableMetaData(provider));
      else if (this.isProvider(provider)) module.addProvider(provider);
      else throw new InvalidProviderException(provider, module.metatype.name);
    }
  }

  private getExportToken(_export: Type<any> | string | symbol): InjectionToken | undefined {
    if (isSymbol(_export) || isString(_export)) return _export;
    else if (this.isAction(_export)) return this.metaDataScanner.scanActionMetaData(_export).selector;
    else if (this.isDataPipe(_export)) return this.metaDataScanner.scanDataPipeMetaData(_export).selector;
    else if (this.isModule(_export) || this.isInjectable(_export) || this.isTask(_export)) return _export;
    else return _export;
  }

  private isProvider(provider: Object): provider is Provider {
    return !!(provider as any).provide;
  }

  private isModuleWithProviders(module: ModuleDefinition): module is ModuleWithProviders {
    return module && !!(module as ModuleWithProviders).module;
  }

  private isForwardReference(module: ModuleDefinition): module is ForwardReference {
    return module && !!(module as ForwardReference).forwardRef;
  }

  private isPromiseDynamicModule(obj: ModuleDefinition): obj is Promise<ModuleWithProviders> {
    return obj instanceof Promise;
  }

  private isTask(metatype: Type<any>) {
    return this.metaDataScanner.isTask(metatype);
  }

  private isAction(metatype: Type<any>) {
    return this.metaDataScanner.isAction(metatype);
  }

  private isDataPipe(metatype: Type<any>): boolean {
    return this.metaDataScanner.isDataPipe(metatype);
  }

  private isModule(module: ModuleDefinition): module is Type<any> {
    return this.metaDataScanner.isModule(module);
  }

  private isInjectable(metatype: Provider): metatype is Type<any> {
    return this.metaDataScanner.isInjectable(metatype);
  }
}
/*
exposeModuleExports(module: Module): Array<DependencyContainer> {
    const exposes: Array<DependencyContainer> = new Array();
    const exports: Array<Type<any> | string | symbol> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module.metatype) || [];

    for (const _export of exports) {
      const _exportToken: InjectionToken | undefined = this.getExportToken(_export);
      if (!_exportToken) throw new Error(`An export item array ${_export.toString()} is not a valid module export`);
      if (this.isModule(_export as Type<any>)) {
        const exportedModule: Module | undefined = module.imports.get(_export);
        if (!exportedModule) {
        }
      }
      if (isSymbol(_export) || isString(_export)) {
        if (!module!.getProvider(_export)) throw new Error(`Invalid provider export ${_export.toString()} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isInjectable(_export)) {
        if (!module!.getInjectable(_export)) throw new Error(`Invalid injectable export ${_export.toString()} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isAction(_export)) {
        if (!module!.getAction(Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, _export))) throw new Error(`Invalid action export ${_export} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isDataPipe(_export)) {
        if (!module!.getDataPipe(Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, _export))) throw new Error(`Invalid datapipe export ${_export} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isTask(_export)) {
        if (!module!.tasks.get(Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, _export))) throw new Error(`Invalid task export ${_export} , it is not found within the module ${module!.metatype.name}`);
      } else if (this.isModule(_export)) {
        const exportedModule: Module | undefined = module.getModuleImportByMetatype(_export);
        if (!exportedModule) throw new Error(`Invalid module export ${_export} , it is not found within the module ${module!.metatype.name}`);
        else this.exposeModuleExports(exportedModule);
      } else {
        module!.exports.add(_export);
      }
    }

    return exposes;
  }
*/
/*
  public async scanModulesImports(moduleDef: Type<any>) {
    const moduleRef: Module = this.container.getModule(moduleDef);
    const imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, moduleDef) || [];
    for (const importedModuleDef of imports) {
      const module: Module = this.isModuleWithProviders(importedModuleDef) ? this.container.addModuleWithProviders(importedModuleDef) : this.container.getModule(importedModuleDef);
      moduleRef.addImport(module);
    }
    moduleRef.status = "completed";
  }
  */

/* async scanModules(moduleDef: ModuleDefinition): Promise<Module> {
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }
    commented
    if (!this.isModule(moduleDef as Type<any>) || !this.isModuleWithProviders(moduleDef)) {
      throw new InvalidModuleException(moduleDef.toString());
    }
    commented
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
  */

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
/*

 private isDataPipe(metatype: Type<any>): boolean {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == PIPE_WATERMARK;
  }

  private isModuleWithProviders(module: ModuleDefinition): module is ModuleWithProviders {
    return module && !!(module as ModuleWithProviders).module;
  }

  private isForwardReference(module: ModuleDefinition): module is ForwardReference {
    return module && !!(module as ForwardReference).forwardRef;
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
  */
