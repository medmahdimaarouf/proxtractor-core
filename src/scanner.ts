import { ACTION_WATERMARK, INJECTABLE_WATERMARK, MODULE_REFLECTION_DECLARATIONS_KEY, MODULE_REFLECTION_EXPORTS_KEY, MODULE_REFLECTION_IMPORTS_KEY, MODULE_REFLECTION_PROVIDERS_KEY, MODULE_WATERMARK, PIPE_WATERMARK, TASK_WATERMARK } from "./constants";
import { } from "./decorators/module_decorator";
import { InvalidModuleException, InvalidProviderException, ModuleCircularDependecyException, UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { ClassProvider, ExistingProvider, FactoryProvider, ValueProvider } from "./injector";
import { PrxContainer } from "./injector/container";
import { Module } from "./injector/module";
import { DynamicModule } from "./interfaces/modules";
import { InjectionToken } from "./interfaces/modules/injection-token.interface";
import { ModuleDefinition } from "./interfaces/modules/module-definition.interface";
import { Provider } from "./interfaces/modules/provider.interface";
import { Type } from "./interfaces/type.interface";

export class DependenciesScanner {
  constructor(private container: PrxContainer) {}

  async scan(moduleDef: Type<any>) {
    const { module: module, token: token, inserted: inserted } = await this.scanModule(moduleDef);
    await this.scanModuleProviders(module, [], token);
    await this.scanModuleComponents(module);
    await this.scanModuleImports(module);
  }

  async scanModule(moduleDef: ModuleDefinition): Promise<{ token: InjectionToken; module: Module; inserted: boolean; providers?: Array<Provider> }> {
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }

    if (this.isDynamicModule(moduleDef)) {
      const { module: module, token: token, inserted: inserted } = this.container.insertDynamicModule(moduleDef.module);
      await this.scanModule(moduleDef.module);
      return { module: module, token: token, inserted: inserted, providers: moduleDef.providers || [] };
    } else if (this.isModule(moduleDef)) {
      return this.container.insertModule(moduleDef);
    } else throw new InvalidModuleException(moduleDef ? (moduleDef as Type<any>).name : "Unknown");
  }

  async scanModuleImports(moduleRef: Module) {
    const module_imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, moduleRef.metatype) || [];
    await module_imports.forEach(async (module_import_def) => {
      if (!module_import_def) throw new InvalidModuleException("Undefined", moduleRef.metatype.name);
      const { module: module, token: token, inserted: inserted, providers: providers } = await this.scanModule(module_import_def);

      if (inserted && module.status == "partial") throw new ModuleCircularDependecyException(module.name, moduleRef.metatype.name);
      if (((Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, moduleRef.metatype) as Array<any>) || []).includes(module.metatype)) module.exports.add(token);

      await this.scanModuleProviders(module, providers || [], token);
      await this.scanModuleComponents(module);
      await this.scanModuleImports(module);
      // we can add moduleRef.extend(module) here for content extending
    });
  }

  scanModuleProviders(moduleRef: Module, extraProviders: Array<Provider>, token: InjectionToken) {
    const module_providers: Array<Provider> = [...Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, moduleRef.token), ...extraProviders];
    module_providers.forEach((p) => {
      if (!this.isInjectable(p as Type<any>) || !this.isClassProvider(p) || !this.isExistProvider(p) || !this.isFactoryProvider(p) || !this.isValueProvider(p)) throw new InvalidProviderException(p);
      this.container.insertProviderToModule(p, token);
    });
  }

  scanModuleComponents(moduleRef: Module) {
    const components: Array<any> = Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, moduleRef.metatype) || [];
    const exports: Array<any> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, moduleRef.metatype) || [];
    components.forEach((component) => {
      if (this.isInjectable(component)) this.container.insertInjectableToModule(component, moduleRef.token);
      else if (this.isDataPipe(component)) this.container.insertDataPipeToModule(component, moduleRef);
      else if (this.isAction(component)) this.container.insertActionToModule(component, moduleRef);
      else if (this.isTask(component)) this.container.insertActionToModule(component, moduleRef);
      else throw new UnknownClassInModuleException(moduleRef.metatype.name, component.name);
      if (exports.includes(component)) {
        moduleRef.exports.add(component);
      }
    });
  }

  isTask(metatype: Type<any>) {
    return !!Reflect.getMetadata(TASK_WATERMARK, metatype);
  }

  isAction(metatype: Type<any>) {
    return !!Reflect.getMetadata(ACTION_WATERMARK, metatype);
  }

  isModule(metatype: Type<any>) {
    return !!Reflect.getMetadata(MODULE_WATERMARK, metatype);
  }

  private isInjectable(metatype: Type<any>): boolean {
    return !!Reflect.getMetadata(INJECTABLE_WATERMARK, metatype);
  }

  private isDataPipe(metatype: Type<any>): boolean {
    return !!Reflect.getMetadata(PIPE_WATERMARK, metatype);
  }
  private isDynamicModule(module: ModuleDefinition): module is DynamicModule {
    return module && !!(module as DynamicModule).module;
  }

  private isPromiseDynamicModule(obj: ModuleDefinition): obj is Promise<DynamicModule> {
    return obj instanceof Promise;
  }

  private isValueProvider(provider: Provider): provider is ValueProvider {
    return !!(provider as ValueProvider).useValue;
  }

  private isFactoryProvider(provider: Provider) {
    return !!(provider as FactoryProvider).useFactory;
  }

  private isClassProvider(provider: Provider): provider is ClassProvider {
    return !!(provider as ClassProvider).useClass;
  }

  private isExistProvider(provider: Provider): provider is ExistingProvider {
    return !!(provider as ExistingProvider).useExisting;
  }

  reflectModule(module: ModuleDefinition) {}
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
