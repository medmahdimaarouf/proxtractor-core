import { Type } from "./facade/type";
import { InjectionToken } from "./injection_token";
import { Module } from "./module";

export abstract class AbstarctInjector {
  abstract get<T>(token: any): T;
}

export class NullInjector extends AbstarctInjector {
  get<T>(token: InjectionToken<T>): T {
    throw new Error(`No provider found for ${String(token)}`);
  }
}


export class Injector extends AbstarctInjector {
  constructor(private readonly module: Module) {
    super();
  }

  public get<T>(token: InjectionToken): T {
    const provider = this.module.getProvider(token);

    if (!provider) {
      throw new Error(`No provider found for ${String(token)}`);
    }

    if (this.module.injectables.has(token)) {
      return this.createInstance(this.module.injectables.get(token)!.metaType);
    }

    if (this.module.actions.has(token)) {
      return this.createInstance(this.module.actions.get(token)!.metaType);
    }

    if (this.module.dataPipes.has(token)) {
      return this.createInstance(this.module.dataPipes.get(token)!.metaType);
    }

    if (this.module.tasks.has(token)) {
      return this.createInstance(this.module.tasks.get(token)!.metaType);
    }

    throw new Error(`Unsupported provider type for ${String(token)}`);
  }

  private createInstance<T>(type: Type<T>): T {
    const dependencies = Reflect.getMetadata("design:paramtypes", type) || [];
    const injections = dependencies.map((dependency: any) => this.get(dependency));
    return new type(...injections);
  }
}

export const NULL_INJECTOR = new NullInjector();