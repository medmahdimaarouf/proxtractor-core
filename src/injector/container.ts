import { DependencyNode } from "src/inspector/interfaces/node.interface";
import { InjectionToken } from "./injection_token";
import { Module } from "./module";
import { Provider } from "./provider";
import { Type } from "src/interfaces/type.interface";
import { InstanceWrapper } from "./instance-wrapper";
import { ACTION_REFLECTOR_SELECTOR_KEY, DATAPIPE_REFLECTOR_SELECTOR_KEY } from "src/constants";
import { Injectable } from "./metadata";
import { Pipe } from "src/interfaces/pipe.interface";
import { Action } from "src/action";

type ClassNodeType = "injectable" | "pipe" | "action" | "task";
interface ClassNode {
  metatype: Type<any>;
  module: InjectionToken;
  token: InjectionToken;
  type: ClassNodeType;
}


export class PrxContainer {
    readonly nodes: Map<InjectionToken, ClassNode> = new Map();
    readonly modules: Map<InjectionToken, Module> = new Map();
  
    insertModule(metatype: Type<any>): { module: Module; inserted: boolean; token: InjectionToken } {
      const inserted = this.modules.has(metatype);
      if (!inserted) this.modules.set(metatype, new Module(metatype));
      return { module: this.modules.get(metatype)!, token: metatype, inserted: inserted };
    }
  
    insertDynamicModule(metatype: Type<any>): { module: Module; inserted: boolean; token: InjectionToken } {
      const token: InjectionToken = new String(Date.now()).toString();
      this.modules.set(token, new Module(metatype));
      return { module: this.modules.get(metatype)!, token: token, inserted: this.modules.has(metatype) };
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
  
    insertActionToModule(metaType: Type<any>, moduleRef: Module) {
      const metatypeToken: InjectionToken = Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, metaType);
      if (!this.nodes.has(metatypeToken)) {
        this.nodes.set(metatypeToken, { metatype: metaType, type: "action", token: metatypeToken, module: moduleRef.token });
      }
      let node = this.nodes.get(metaType)!;
      moduleRef.actions.set(metatypeToken, new InstanceWrapper<Action>(metaType));
      return node;
    }
  
    insertTaskToModule(metaType: Type<any>, module: Type<any>) {
      const moduleRef = this.modules.get(module)!;
  
      if (!this.nodes.has(metaType)) {
        this.nodes.set(metaType, { metatype: metaType, type: "action", token: metaType, module: moduleRef.token });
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
  
    addModuleToModule(modue: Module, token: InjectionToken) {}
  }