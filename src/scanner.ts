import { Provider } from "./interfaces/modules/provider.interface";
import { InjectionToken } from "./interfaces/modules/injection-token.interface";
import { Action } from "./action";
import { ACTION_WATERMARK, INJECTABLE_WATERMARK, MODULE_REFLECTION_IMPORTS_KEY, MODULE_REFLECTION_PROVIDERS_KEY, MODULE_WATERMARK, PIPE_WATERMARK, TASK_WATERMARK } from "./constants";
import { InvalidModuleException, UnknownClassInModuleException, InvalidProviderException,ModuleCircularDependecyException } from "./errors/exceptions/invalid-module-class.exception";
import { ClassProvider, ExistingProvider, FactoryProvider, Injectable, ValueProvider } from "./injector";
import { InstanceWrapper } from "./injector/instance-wrapper";
import { Module } from "./injector/module";
import { DynamicModule, ModuleMetaData } from "./interfaces/modules";
import { ModuleDefinition } from "./interfaces/modules/module-definition.interface";
import { Pipe } from "./interfaces/pipe.interface";
import { Type } from "./interfaces/type.interface";
import { ModuleReflector } from "./reflector";
function generateId(): string {
  return new String(Date.now()).toString();
}
type ClassNodeType = "injectable" | "pipe" | "action" | "task";
interface ClassNode {
  id: string;
  module: InjectionToken;
  token: Function;
  type: ClassNodeType;
}

interface ModuleNode {
  token: InjectionToken;
}

interface ModulesScanParameters {
  moduleDefinition: ModuleDefinition;
  scope?: Type<unknown>[];
  ctxRegistry?: (DynamicModule | Type<unknown>)[];
  //overrides?: ModuleOverride[];
  lazy?: boolean;
}

export class DependenciesScanner {
  constructor(private container: DependenciesContainer) {}

  scan(module: Type<any>) {}

  async scanModule(moduleDef: ModuleDefinition, extraProviders?: Array<Provider>): Promise<{ token: InjectionToken; module: Module }> {
    let moduleRef!: Type<any>;
    if (this.isDynamicModule(moduleDef)) {
      return await this.scanDynamicModule(moduleDef);
    } else if (this.isPromiseDynamicModule(moduleDef)) {
      let dynamicModuleResolve: DynamicModule = await moduleDef;
      return await this.scanDynamicModule(dynamicModuleResolve);
    } else if (this.isModule(moduleDef)) {
      moduleRef = moduleDef;
    } else throw new InvalidModuleException(moduleDef ? (moduleDef as Type<any>).name : "Unknown");

    const { module: module, token: token } = this.container.insertModule(moduleRef);

    this.scanModuleProviders(moduleRef, extraProviders || [], token);
    await this.scanModuleImports(moduleRef, token);
    //this.scanModuleExports(moduleRef, token);
    module.status = "completed";
    return { module: module, token: token };
  }

  async scanDynamicModule(moduleDef: DynamicModule): Promise<{ token: InjectionToken; module: Module }> {
    const { module: module, token: token } = this.container.insertDynamicModule(moduleDef.module);
    await this.scanModule(moduleDef.module, moduleDef.providers || []);
    return { module: module, token: token };
  }

  scanModuleProviders(moduleDef: Type<any>, extraProviders: Array<Provider>, token: InjectionToken) {
    const module_providers: Array<Provider> = [...Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, moduleDef), ...extraProviders];
    module_providers.forEach((p) => {
      if (!this.isInjectable(p as Type<any>) || !this.isClassProvider(p) || !this.isExistProvider(p) || !this.isFactoryProvider(p) || !this.isValueProvider(p)) throw new InvalidProviderException(p);
      this.container.insertProviderToModule(p, token);
    });
  }

  async scanModuleImports(moduleDef: Type<any>, token: InjectionToken) {
    const module_imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, moduleDef) || [];
    await module_imports.forEach(async (module_import_def) => {
      //throw new ModuleCircularDependecyException(modf)
      const { module: module, token: token } = await this.scanModule(module_import_def);
    });
  }

  scanClass(metatype: Type<any>, module: Type<any>) {
    if (this.isInjectable(metatype)) this.container.insertInjectableToModule(metatype, module);
    else if (this.isDataPipe(metatype)) this.container.insertDataPipeToModule(metatype, module);
    else if (this.isAction(metatype)) this.container.insertActionToModule(metatype, module);
    else if (this.isTask(metatype)) this.container.insertActionToModule(metatype, module);
    else throw new UnknownClassInModuleException(module.name, metatype.name);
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

class DependenciesContainer {
  readonly nodes: Map<InjectionToken, ClassNode> = new Map();
  readonly modules: Map<InjectionToken, Module> = new Map();

  insertModule(metatype: Type<any>): { module: Module; token: InjectionToken } {
    if (this.modules.has(metatype)) this.modules.set(metatype, new Module(metatype));
    return { module: this.modules.get(metatype)!, token: metatype };
  }

  insertDynamicModule(metatype: Type<any>): { module: Module; token: InjectionToken } {
    const token: InjectionToken = new String(Date.now()).toString();
    this.modules.set(token, new Module(metatype));
    return { module: this.modules.get(metatype)!, token: token };
  }

  insertInjectableToModule(metaType: Type<any>, module: InjectionToken): ClassNode {
    const moduleRef = this.modules.get(module)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { id: generateId(), type: "injectable", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.providers.set(node.token, new InstanceWrapper<Injectable>(metaType));
    return node;
  }

  insertDataPipeToModule(metaType: Type<any>, module: Type<any>) {
    const moduleRef = this.modules.get(module)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { id: generateId(), type: "pipe", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.dataPipes.set(node.token, new InstanceWrapper<Pipe>(metaType));
    return node;
  }

  insertActionToModule(metaType: Type<any>, module: Type<any>) {
    const moduleRef = this.modules.get(module)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { id: generateId(), type: "action", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.actions.set(node.token, new InstanceWrapper<Action>(metaType));
    return node;
  }

  insertTaskToModule(metaType: Type<any>, module: Type<any>) {
    const moduleRef = this.modules.get(module)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { id: generateId(), type: "action", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.tasks.set(node.token, new InstanceWrapper<any>(metaType));
    return node;
  }

  insertProviderToModule(provider: Provider | Function, token: InjectionToken) {
    const moduleRef = this.modules.get(token)!;

    if (!this.nodes.has(provider as Function)) {
      this.insertInjectableToModule(provider as Type<any>, token);
    }
    let node = this.nodes.get(provider as Function)!;
    //moduleRef.providers.set(node.token, new InstanceWrapper<Provider>(provider as Function));
    return node;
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
