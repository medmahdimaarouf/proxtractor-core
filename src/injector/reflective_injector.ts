import { INJECT_CONSTRCUTOR_DEPENDENCY_KEY, INJECT_METHOD_DEPENDENCY_KEY, INJECT_PROPERTY_DEPENDENCY_KEY, InjectionToken, InjectMetaData, Scope, Type } from "@proxtractor/common";
import { Injector } from ".";
import { ClassDependencyContainer, DependencyContainer } from "./instance-wrapper";
import { NULL_INJECTOR } from "./injector";
import { Module } from "./module";

export class ReflectiveInjector extends Injector<ClassDependencyContainer<any>> {
  constructor(container: ClassDependencyContainer<any>) {
    super(container);
  }

  resolve<T>(options?: { token?: InjectionToken<T>; scope?: Scope; optional?: boolean }): T | null {
    if (!options?.token) {
      if (options?.scope == Scope.REQUEST) return this.createInstance();
      else {
        if (!this.value) this.value = this.createInstance();
        return this.value;
      }
    }
    const injector: Injector<DependencyContainer> = this.container.getInjector(options.token);
    if (injector === NULL_INJECTOR) {
      if (options.optional) return null;
      else throw new Error(`Null injector found for ${(options.token as Type<any>).name || options.token.toString()} in ${(this.container.host as Module).name}`);
    }
    else return injector.resolve({ scope: options.scope, optional: options.optional });
  }

  private createInstance<T>(): T {
    const _class = this.container.dependency;
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, _class) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", _class) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam
        ? this.resolve({
          token: injectParam.token,
          scope: injectParam.scope?.scope,
          optional: injectParam.scope?.optional || (injectParam.scope?.skipSelf && paramType === _class),
        })
        : this.resolve({ token: paramType });
    });

    const instance = new _class(...injections);

    // Resolve property dependencies
    const propertyDependencies: Map<string | symbol, InjectMetaData> = Reflect.getMetadata(INJECT_PROPERTY_DEPENDENCY_KEY, _class) || new Map();
    propertyDependencies.forEach((dependency: any) => {
      instance[dependency.key] = this.resolve(dependency);
    });

    return instance;
  }

  resolveMethodArgs(key: string): Array<any> {
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_METHOD_DEPENDENCY_KEY, this.container.dependency.prototype, key) || new Map();
    let fnDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", this.container.dependency.prototype, key) || [];
    return fnDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam
        ? this.resolve({
          token: injectParam.token,
          scope: injectParam.scope?.scope,
          optional: injectParam.scope?.optional,
        })
        : this.resolve({ token: paramType });
    });
  }
}
