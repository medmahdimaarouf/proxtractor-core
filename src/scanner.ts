import { Action } from "./action";
import { ACTION_WATERMARK, INJECTABLE_WATERMARK, MODULE_WATERMARK, PIPE_WATERMARK, TASK_WATERMARK } from "./constants";
import { InvalidModuleException, UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { Injectable, InjectionToken, Provider } from "./injector";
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

  scan(module: ModulesScanParameters) {}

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

    const module_reflection: ModuleMetaData = new ModuleReflector(moduleRef).reflect();
    let module: Module = this.container.insertModule(moduleRef);
    this.scanModuleProviders(module.token, [...dynamicModuleProviders, ...(module_reflection.providers || [])]);
    this.scanModuleImports(module.token, module_reflection.imports);
    return module;
  }

  scanModuleImports(token: string, imports: (Type<any> | import("./interfaces/modules").DynamicModule | Promise<import("./interfaces/modules").DynamicModule>)[] | undefined) {
    throw new Error("Method not implemented.");
  }

  scanModuleProviders(token: InjectionToken, providers: Array<Provider | Function>) {
    providers.forEach((provider) => {
      this.container.insertProviderToModule(provider, token);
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

  reflectModule(module: ModuleDefinition) {}
}

class DependenciesContainer {
  readonly nodes: Map<InjectionToken, ClassNode> = new Map();
  readonly modules: Map<InjectionToken, Module> = new Map();

  insertModule(metatype: Type<any>): Module {
    if (this.modules.has(metatype)) this.modules.set(metatype, new Module(metatype));
    return this.modules.get(metatype)!;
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
