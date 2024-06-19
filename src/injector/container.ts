import { DependencyNode } from "src/inspector/interfaces/node.interface";
import { Module } from "./module";
import { Provider } from "./provider";
import { InstanceWrapper } from "./instance-wrapper";
import { Injectable } from "./metadata";
import { Pipe } from "src/interfaces/pipe.interface";
import { ACTION_REFLECTOR_SELECTOR_KEY, Action, ActionMetaData, DATAPIPE_REFLECTOR_SELECTOR_KEY, InjectionToken, Type } from "@proxtractor/common";
import { ActionComponent } from "src/interfaces/action.interface";

type ClassNodeType = "injectable" | "pipe" | "action" | "task";
interface ClassNode {
  metatype: Type<any>;
  module: InjectionToken;
  token: InjectionToken;
  type: ClassNodeType;
}

export class PrxContainer {
  
  readonly modules: Map<InjectionToken, Module> = new Map();
  readonly nodes: Map<InjectionToken, ClassNode> = new Map();


  getModule(token: InjectionToken): Module {
    return this.modules.get(token)!;
  }
  /**
   * It inserters module in prox container a static module
   * @param metatype
   * @returns
   */
  insertModule(metatype: Type<any>): { module: Module; inserted: boolean; token: InjectionToken } {
    if (this.modules.has(metatype)) {
      return { module: this.modules.get(metatype)!, token: metatype, inserted: false };
    }else{
      const module = new Module(metatype);
      console.log(`inserting module : `,metatype)
      this.modules.set(metatype,module);
      return { module: module, token: metatype, inserted: false };
    }
  }

  insertDynamicModule(metatype: Type<any>): { module: Module; inserted: boolean; token: InjectionToken } {
    const { module: module, token: token, inserted: inserted } = this.insertModule(metatype);
    // module to be cloned
    return { module: module, token: token, inserted: inserted };
  }

  insertInjectableToModule(metaType: Type<any>, module: InjectionToken): ClassNode {
    const moduleRef = this.modules.get(module)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { metatype: metaType, type: "injectable", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.providers.set(node.token, new InstanceWrapper<Injectable>(metaType));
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
    moduleRef.dataPipes.set(node.token, new InstanceWrapper<Pipe>(metaType));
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
    moduleRef.actions.set(node.token, new InstanceWrapper<Action>(metaType));
    return node;
  }

  insertTaskToModule(metaType: Type<any>, token: Module) {
    const moduleRef = this.modules.get(token.metatype)!;

    if (!this.nodes.has(metaType)) {
      this.nodes.set(metaType, { metatype: metaType, type: "task", token: metaType, module: moduleRef.token });
    }
    let node = this.nodes.get(metaType)!;
    moduleRef.tasks.set(node.token, new InstanceWrapper<any>(metaType));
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

  addModuleToModule(modue: Module, token: InjectionToken) {}
}
