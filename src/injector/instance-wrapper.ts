import { InjectionToken, Provider, ReflectiveMetaData, Type } from "@proxtractor/common";
import { Module } from "./module";
import { Injector, NULL_INJECTOR, ProviderInjector, ReflectiveInjector } from "./injector";
import { UuidFactory } from "../inspector/uuid-factory";

export type DependencyType = "provider" | "injectable" | "action" | "datapipe" | "task";

export abstract class DependencyContainer<T = any> {
  private readonly uuid: string;
  host: DependencyContainer;
  dependencies: Map<InjectionToken, DependencyContainer> = new Map();
  values: Map<InjectionToken, any> = new Map();

  get id(): string { return this.uuid; }

  constructor(public dependency: T, host?: DependencyContainer) {
    this.uuid = UuidFactory.get();
    this.host = host || NULL_DEPENDENCY_CONTAINER;
  }
  abstract get injector(): Injector<DependencyContainer>;
  abstract get(token: InjectionToken): DependencyContainer | undefined;
  public getInjector(token: InjectionToken): Injector<DependencyContainer> {
    let container: DependencyContainer | undefined = this.get(token);
    return container ? container.injector : NULL_INJECTOR;
  }

  public isHostedBy(container: DependencyContainer): boolean {
    return this.host === container;
  }
}

export class ClassDependencyContainer<T = any> extends DependencyContainer<Type<T>> {
  private _injector: ReflectiveInjector;
  constructor(public metadata: ReflectiveMetaData, host?: DependencyContainer) {
    super(metadata.ctr, host);
    this._injector = new ReflectiveInjector(this);
  }

  getMetadata<M extends ReflectiveMetaData>(): M {
    return this.metadata as M;
  }

  get injector(): ReflectiveInjector {
    return this._injector;
  }

  get metatype(): Type<any> {
    return this.metadata.ctr;
  }

  get(token: InjectionToken): DependencyContainer | undefined {
    return this.dependencies.get(token) || this.host.get(token);
  }
}

export class ProviderDependencyContainer extends DependencyContainer<Provider> {
  value: any;
  _injector: Injector<ProviderDependencyContainer>;
  constructor(provider: Provider, host?: Module) {
    super(provider, host);
    this._injector = new ProviderInjector(this);
  }

  get injector(): Injector<ProviderDependencyContainer> {
    return this._injector;
  }

  get(token: InjectionToken): DependencyContainer | undefined {
    return this.dependencies.get(token) || this.host.get(token);
  }
}

export class NullDependencyContainerHost extends DependencyContainer {

  get injector(): Injector<DependencyContainer> {
    throw new Error("Null injector found");
  }

  get(token: InjectionToken): DependencyContainer | undefined {
    throw new Error(`No provider found with ${token.toString()}`);
  }
}

export const NULL_DEPENDENCY_CONTAINER = new NullDependencyContainerHost(null);
