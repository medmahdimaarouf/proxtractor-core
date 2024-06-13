import {
  ACTION_WATERMARK,
  ActionMetaData,
  DynamicModule,
  INJECTABLE_WATERMARK,
  InjectionToken,
  MODULE_REFLECTION_DECLARATIONS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  MODULE_WATERMARK,
  PIPE_WATERMARK,
  Provider,
  REFLECTOR_TYPE_KEY,
  TASK_WATERMARK,
  Type,
} from "@proxtractor/common";
import { InvalidModuleException, InvalidProviderException, ModuleCircularDependecyException, UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { ClassProvider, ExistingProvider, FactoryProvider, ValueProvider } from "./injector";
import { PrxContainer } from "./injector/container";
import { Module } from "./injector/module";
import { ModuleDefinition } from "./interfaces/modules/module-definition.interface";
import { MetaDataScanner } from "./metadata-scanner";
import { ModuleRef } from "./injector/module_ref";

export interface DependencyNode {
  token: string;
  isExported: boolean;
}

export interface ModuleDependencyNode extends DependencyNode {
  ctr: Function;
}

export interface ClassDependencyNode {}

export class DependenciesScanner {
  private dependencies_tree: Map<string, DependencyNode> = new Map();

  constructor(private container: PrxContainer, private metaDataScanner: MetaDataScanner) {}

  async scan(moduleRef: ModuleDefinition) {
    const { module: module, token: token, inserted: inserted } = await this.scanModule(moduleRef);
    return module;
  }

  async scanModule(moduleDef: ModuleDefinition): Promise<{ token: InjectionToken; module: Module; inserted: boolean }> {
    if (this.isDynamicModule(moduleDef)) {
      const { module: module, token: token, inserted: inserted } = this.container.insertModule(moduleDef.module);
      moduleDef.providers?.forEach((p) => module.addProvider(p));
      return { module: module, token: token, inserted: inserted };
    } else if (this.isModule(moduleDef)) {
      const { module: module, token: token, inserted: inserted } = this.container.insertModule(moduleDef);
      await this.scanModuleImports(token);
      await this.scanModuleProviders(module);
      await this.scanModuleComponents(module);
      //await this.scanModuleExports(module);
      module.status = "completed";
      return { module: module, token: token, inserted: inserted };
    } else throw new InvalidModuleException(moduleDef ? (moduleDef as Type<any>).name : "Unknown");
  }

  scanModuleExports(module: Module) {
    //throw new Error("Method not implemented.");
  }

  async scanDynamicModule(dynamicModule: DynamicModule) {
    const { module: module, token: token, inserted: inserted } = this.container.insertModule(dynamicModule.module);
  }

  async scanModuleImports(token: InjectionToken) {
    const moduleRef: Module = this.container.getModule(token);
    const module_imports: Array<ModuleDefinition> = this.metaDataScanner.scanModuleMetaData(moduleRef.metatype).imports!;
    for await (let module_def of module_imports) {
      let meta_type: Type<any>;
      if (this.isPromiseDynamicModule(module_def)) {
        module_def = await module_def;
      }

      if (this.isDynamicModule(module_def)) {
        meta_type = module_def.module;
      } else if (this.isModule(module_def)) {
      }
      const { module: module, token: token, inserted: inserted } = await this.scanModule(module_import);
      if (inserted && module.status == "partial") throw new ModuleCircularDependecyException(module.name, moduleRef.metatype.name);
    }
  }

  scanModuleProviders(moduleRef: Module) {
    const module_providers: Array<Provider> = Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, moduleRef.metatype);
    module_providers.forEach((p) => {
      this.scanModuleProvider(moduleRef, p);
    });
  }

  scanModuleComponents(moduleRef: Module) {
    const declarations: Array<Type<any>> = Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, moduleRef.metatype) || [];
    declarations.forEach((declaration) => {
      if (this.isInjectable(declaration)) this.container.insertInjectableToModule(declaration, moduleRef.token);
      else if (this.isDataPipe(declaration)) this.container.insertDataPipeToModule(declaration, moduleRef);
      else if (this.isAction(declaration)) {
        const metaData: ActionMetaData = this.metaDataScanner.scanActionMetaData(declaration);
        //this.container.insertActionToModule({ctr:declaration,selector:}, moduleRef);
      } else if (this.isTask(declaration)) this.container.insertTaskToModule(declaration, moduleRef);
      else throw new UnknownClassInModuleException(moduleRef.metatype.name, declaration.name);
    });
  }

  scanModuleProvider(moduleRef: Module, provider: Provider) {
    if (!this.isInjectable(provider as Type<any>) && !this.isClassProvider(provider) && !this.isExistProvider(provider) && !this.isFactoryProvider(provider) && !this.isValueProvider(provider)) {
      throw new InvalidProviderException(provider);
    }
    this.container.insertProviderToModule(provider, moduleRef);
  }

  isTask(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == TASK_WATERMARK;
  }

  isAction(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == ACTION_WATERMARK;
  }

  isModule(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == MODULE_WATERMARK;
  }

  private isInjectable(metatype: Type<any>): boolean {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == INJECTABLE_WATERMARK;
  }

  private isDataPipe(metatype: Type<any>): boolean {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == PIPE_WATERMARK;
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
