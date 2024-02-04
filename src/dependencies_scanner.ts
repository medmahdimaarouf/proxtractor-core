import { ModuleReflection } from "./reflector/module_reflector";
import { Action } from "./action";
import { ACTION_WATERMARK, INJECTABLE_WATERMARK, PIPE_WATERMARK, TASK_WATERMARK } from "./constants";
import { UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { ClassProvider, ExistingProvider, FactoryProvider, Injectable, InjectionToken, Provider, TypeProvider, ValueProvider } from "./injector";
import { PrxContainer } from "./injector/container";
import { Type } from "./injector/facade/type";
import { InstanceWrapper } from "./injector/instance-wrapper";
import { Module } from "./injector/module";
import { ModuleContainer } from "./injector/module_container";
import { DynamicModule, ModuleMetaData } from "./interfaces/modules";
import { Pipe } from "./interfaces/pipe.interface";
import { ModuleReflector } from "./reflector";
import { ModuleDefinition } from "./interfaces/modules/module-definition.interface";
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

export class DependenciesScanner {
  constructor(private container: DependenciesContainer) {}

  scanModule(metatype: ModuleDefinition, providers?: Array<Provider>): Module {
    const module_reflection: ModuleMetaData = new ModuleReflector(metatype).reflect();
    let module: Module = this.container.insertModule(metatype);
    this.scanModuleProviders(module.token, module_reflection.providers || []);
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

  private isInjectable(metatype: Type<any>): boolean {
    return !!Reflect.getMetadata(INJECTABLE_WATERMARK, metatype);
  }

  private isDataPipe(metatype: Type<any>): boolean {
    return !!Reflect.getMetadata(PIPE_WATERMARK, metatype);
  }
  private isDynamicModule(module: Type<any> | DynamicModule): module is DynamicModule {
    return module && !!(module as DynamicModule).module;
  }
}
