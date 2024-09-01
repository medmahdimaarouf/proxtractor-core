import { InjectionToken, ModuleMetaData, Provider, TaskMetaData, Type } from "@proxtractor/common";
import { uid } from "uid";
import { Injector, NullInjector } from "./injector";
import { ClassDependencyContainer, DependencyContainer, NullDependencyContainerHost, ProviderDependencyContainer } from "./instance-wrapper";
import { Injectable } from "./metadata";
import { Module } from "./module";
import { ConsoleLogger } from "../services";
import { TaskBuilder, TaskTemplate } from "../builder";

type ClassNodeType = "injectable" | "pipe" | "action" | "task";
interface ClassNode {
  metatype: Type<any>;
  module: InjectionToken;
  token: InjectionToken;
  type: ClassNodeType;
}

export class PrxContainer extends DependencyContainer {
  readonly modules: Map<InjectionToken, Module> = new Map();
  //readonly nodes: Map<InjectionToken, DependencyContainer> = new Map();
  readonly globalModules: Map<InjectionToken, Module> = new Map();
  readonly globalInjectables: Map<InjectionToken, ClassDependencyContainer<Injectable>> = new Map();
  readonly internalProviders: Map<InjectionToken, ProviderDependencyContainer> = new Map();

  constructor() {
    super(NullDependencyContainerHost);
  }

  getRootModule(): Module {
    return this.modules.values().next().value;
  }

  getModule(token: InjectionToken): Module {
    return this.modules.get(token)!;
  }

  insertModule(metaData: ModuleMetaData): { module: Module; inserted: boolean } {
    if (this.modules.has(metaData.ctr)) {
      return { module: this.modules.get(metaData.ctr)!!, inserted: false };
    } else {
      const module = new Module(metaData, this);
      module.token = metaData.ctr;
      this.modules.set(metaData.ctr, module);
      return { module: module, inserted: true };
    }
  }

  addModuleWithProviders(metaData: ModuleMetaData, providers: Array<Provider>, global?: boolean): { module: Module; inserted: boolean } {
    const module: Module = new Module(metaData, this);
    module.token = metaData.ctr.name + ":" + uid();
    module.isGlobal = !!global;
    providers?.forEach((p) => module.addProvider(p));
    if (global) {
      if (!this.globalModules.has(metaData.ctr)) this.globalModules.set(module.token, module);
      else throw new Error(`The module '${metaData.ctr.name}' is already global  `);
    } else this.modules.set(module.token, module);
    return { module: module, inserted: !this.modules.has(metaData.ctr) };
  }

  createInstances() {
    for (const module of this.modules.values()) {
      module.createInstances();
    }
  }

  async initializeModules(): Promise<void> {
    for await (let module of this.getModules({ global: true })) {
      await module.initialize().catch(error => {
        throw new Error(`Error while initializing module '${module.name}': ${error.message}`);
      })
    }
  }

  get injector(): Injector<DependencyContainer<any>> {
    return new NullInjector(this.dependency);
  }

  getStaticModules(options?: { global?: boolean }): Module[] {
    return Array.from(this.modules.values())
      .concat(options?.global ? Array.from(this.globalModules.values()) : [])
      .filter((m) => !m.isModuleWithProvider);
  }

  getModulesWithProviders(options?: { global?: boolean }): Module[] {
    return Array.from(this.modules.values())
      .concat(options?.global ? Array.from(this.globalModules.values()) : [])
      .filter((m) => m.isModuleWithProvider);
  }

  getModules(options?: { global?: boolean }): Module[] {
    return Array.from(this.modules.values()).concat(options?.global ? Array.from(this.globalModules.values()) : []);
  }

  get(token: InjectionToken): DependencyContainer | undefined {
    if (this.internalProviders.has(token)) return this.internalProviders.get(token);
    else if (this.globalInjectables.has(token)) return this.globalInjectables.get(token);
    else {
      for (let module of this.globalModules.values()) {
        const container = module.get(token);
        if (container != undefined) return container;
      }
    }
    return undefined;
  }

  async buildTasks(): Promise<Map<string, TaskTemplate>> {
    let hasError: boolean = false;
    const logger: ConsoleLogger = new ConsoleLogger();
    const taskTemplates: Map<string, TaskTemplate> = new Map();
    for await (let module of this.getModules({ global: false })) {
      for await (const task of module.tasks.values()) {
        const taskBuilder: TaskBuilder = new TaskBuilder(task.host as Module);
        const templatePath: string = (task.metadata as TaskMetaData).template;
        if (taskTemplates.has(templatePath)) continue;
        await taskBuilder.build(
          task.metadata as TaskMetaData,
          (template) => {
            taskTemplates.set(templatePath, template);
          },
          (error) => {
            hasError = true;
            logger.error(`${error.message}
            Task ${templatePath}`);
          }
        );
      }

      if (hasError) throw new Error(`Failed to build tasks `);
    }
    return taskTemplates;
  }

  /*
  insertInjectableToModule(metaType: Type<any>, module: InjectionToken): ClassNode {
    const moduleRef = this.modules.get(module)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { metatype: metaType, type: "injectable", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.injectables.set(node.token, new DependencyContainer<Injectable>(moduleRef, metaType));
    return node;
  }

  insertDataPipeToModule(metaType: Type<any>, moduleRef: Module) {
    const metatypeToken: InjectionToken = Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, metaType);

    if (!this.nodes.has(metatypeToken)) {
      this.nodes.set(metatypeToken, {
        metatype: metaType,
        type: "pipe",
        token: metatypeToken,
        module: moduleRef.token,
      });
    }
    let node = this.nodes.get(metatypeToken)!;
    moduleRef.dataPipes.set(node.token, new DependencyContainer<Pipe>(moduleRef, metaType));
    return node;
  }

  insertActionToModule(metaType: Type<any>, moduleRef: Module): ClassNode {
    const metatypeToken: InjectionToken = Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, metaType);

    if (!this.nodes.has(metatypeToken)) {
      this.nodes.set(metatypeToken, {
        metatype: metaType,
        type: "action",
        token: metatypeToken,
        module: moduleRef.token,
      });
    }
    let node = this.nodes.get(metatypeToken)!;
    moduleRef.actions.set(node.token, new DependencyContainer<Action>(moduleRef, metaType));
    return node;
  }

  insertTaskToModule(metaType: Type<any>, token: Module) {
    const moduleRef = this.modules.get(token.metatype)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { metatype: metaType, type: "task", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.tasks.set(node.token, new DependencyContainer<any>(moduleRef, metaType));
    return node;
  }

  insertProviderToModule(provider: Provider | Function, token: Module) {
    const moduleRef = this.modules.get(token.metatype)!;

    if (!this.nodes.has(provider as Function)) {
      this.insertInjectableToModule(provider as Type<any>, token.metatype);
    }
    let node = this.nodes.get(provider as Function)!;
    //moduleRef.providers.set(node.token, new InstanceWrapper<Provider>(provider as Function));
    return node;
  }
*/
}
