import { ACTION_WATERMARK, ForwardReference, INJECTABLE_WATERMARK, InjectionToken, MODULE_WATERMARK, ModuleWithProviders, PIPE_WATERMARK, Provider, REFLECTOR_TYPE_KEY, TASK_WATERMARK, Type } from "@proxtractor/common";
import { uid } from "uid";
import { Module } from "../injector/module";
import { ModuleDefinition } from "../interfaces";
import { MetaDataScanner } from "../metadata-scanner";
import { DependencyNode } from "./interfaces/node.interface";

export class DependenciesRegister {
  private readonly modules: Map<InjectionToken, Module> = new Map();
  private readonly nodes: Map<InjectionToken, DependencyNode> = new Map();

  constructor(private metadataScanner: MetaDataScanner) {}

  getModule(token: InjectionToken): Module {
    return this.modules.get(token)!;
  }

  insertModule(metatype: Type<any>): { module: Module; inserted: boolean } {
    if (this.modules.has(metatype)) {
      return { module: this.modules.get(metatype)!!, inserted: false };
    } else {
      const module = new Module(this.metadataScanner.scanModuleMetaData(metatype));
      module.token = metatype;
      this.modules.set(metatype, module);
      return { module: module, inserted: true };
    }
  }

  addModuleWithProviders(moduleWithProviders: ModuleWithProviders): { module: Module; inserted: boolean } {
    const metatype = moduleWithProviders.module;
    const module: Module = new Module(this.metadataScanner.scanModuleMetaData(metatype));
    module.token = metatype.name + ":" + uid();
    moduleWithProviders.providers?.forEach((p) => module.addProvider(p));
    this.modules.set(module.token, module);
    return { module: module, inserted: !this.modules.has(metatype) };
  }

  /*addProvider(provider: Provider): InjectionToken {
    const module: Module = this.modules.get(node.module)!;
    this.nodes.set(node.token, node);
    if (node.type == "action") module.addAction(node.token, node.metattype);

    return node.token;
  }*/

  private isProvider(provider: Provider): provider is Provider {
    return !!(provider as any).provide;
  }

  private isTask(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == TASK_WATERMARK;
  }

  private isAction(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == ACTION_WATERMARK;
  }

  private isModule(module: ModuleDefinition): module is Type<any> {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, module) == MODULE_WATERMARK;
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

  private isForwardReference(module: ModuleDefinition): module is ForwardReference {
    return module && !!(module as ForwardReference).forwardRef;
  }

  private isPromiseDynamicModule(obj: ModuleDefinition): obj is Promise<ModuleWithProviders> {
    return obj instanceof Promise;
  }
}
