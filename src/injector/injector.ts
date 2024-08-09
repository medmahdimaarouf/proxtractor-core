import { ClassProvider, ExistingProvider, FactoryProvider, INJECT_CONSTRCUTOR_DEPENDENCY_KEY, INJECT_FACTORY_DEPENDENCY_KEY, INJECT_PROPERTY_DEPENDENCY_KEY, InjectionScope, InjectMetaData, Provider, Scope, ValueProvider } from "@proxtractor/common";
import { Type } from "./facade/type";
import { InjectionToken } from "./injection_token";
import { ClassDependencyContainer, DependencyContainer, NULL_DEPENDENCY_CONTAINER, ProviderDependencyContainer } from "./instance-wrapper";
import { Module } from "./module";

export abstract class Injector<C extends DependencyContainer> {
  value: any;
  constructor(protected readonly container: C) {}
  resolveAll<T = any>(dependencies: Array<{ token?: InjectionToken<T>; scope?: Scope }>): Array<T> {
    return dependencies?.map((d) => this.resolve(d));
  }
  abstract resolve<T>(params?: { token?: InjectionToken<T>; scope?: Scope }): T;
}

export class NullInjector extends Injector<any> {
  resolve<T>(params?: { token?: InjectionToken<T>; scope?: Scope }): T {
    throw new Error(`No provider found for ${String(params?.token)}`);
  }
}

export class ReflectiveInjector extends Injector<ClassDependencyContainer<any>> {
  constructor(container: ClassDependencyContainer<any>) {
    super(container);
  }

  public resolve<T>(params?: { token?: InjectionToken; scope?: Scope }): T {
    if (!params?.token) {
      if (params?.scope == Scope.REQUEST) return this.createInstance();
      else {
        if (!this.value) this.value = this.createInstance();
        return this.value;
      }
    }
    const container: DependencyContainer | undefined = this.container.get(params.token);
    if (container) return container.injector.resolve({ scope: params.scope });
    else throw new Error(`Unsupported provider type for ${String(params.token)}`);
  }

  private createInstance<T>(): T {
    const _class = this.container.dependency;
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, _class) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", _class) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam ? this.resolve({ token: injectParam.token, scope: injectParam.scope?.scope }) : this.resolve({ token: paramType });
    });

    const instance = new _class(...injections);

    // Resolve property dependencies
    const propertyDependencies: Map<string | symbol, InjectMetaData> = Reflect.getMetadata(INJECT_PROPERTY_DEPENDENCY_KEY, _class) || new Map();
    propertyDependencies.forEach((dependency: any) => {
      instance[dependency.key] = this.resolve(dependency);
    });

    return instance;
  }

  resolveMethodArgs(fn: Function): Array<any> {
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_FACTORY_DEPENDENCY_KEY, fn) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", fn) || [];

    return constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam ? this.resolve({ token: injectParam.token, scope: injectParam.scope?.scope }) : this.resolve({ token: paramType });
    });
  }
}

export class ProviderInjector extends Injector<ProviderDependencyContainer> {
  resolve<T>(params?: { token?: InjectionToken<T>; scope?: Scope }): T {
    if (!params?.token) {
      if (params?.scope == Scope.REQUEST) return this.createInstance();
      else {
        if (!this.value) this.value = this.createInstance();
        return this.value;
      }
    }
    const container: DependencyContainer | undefined = this.container.get(params.token);
    if (container) return container.injector.resolve({ scope: params.scope });
    else throw new Error(`Unsupported provider type for ${String(params.token)}`);
  }

  private createInstance<T>(): T {
    if (this.isValueProvider(this.container.dependency)) return this.resolveValueProvider(this.container.dependency);
    else if (this.isClassProvider(this.container.dependency)) return this.resolveClassProvider(this.container.dependency);
    else if (this.isFactoryProvider(this.container.dependency)) return this.resolveFactoryProvider(this.container.dependency);
    else if (this.isExistProvider(this.container.dependency)) return this.container.get(this.container.dependency.useExisting)?.injector.resolve()!;
    else return this.resolveInjectableProvider(this.container.dependency);
  }

  private resolveInjectableProvider<T>(provider: Type<any>): T {
    const _class = provider;
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, _class) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", _class) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam ? this.resolve({ token: injectParam.token, scope: injectParam.scope?.scope }) : this.resolve({ token: paramType });
    });

    const instance = new _class(...injections);

    // Resolve property dependencies
    const propertyDependencies: Map<string | symbol, InjectMetaData> = Reflect.getMetadata(INJECT_PROPERTY_DEPENDENCY_KEY, _class) || new Map();
    propertyDependencies.forEach((dependency: any) => {
      instance[dependency.key] = this.resolve(dependency);
    });

    return instance;
  }
  private resolveValueProvider<T>(provider: ValueProvider): T {
    return provider.useValue;
  }

  private resolveClassProvider<T>(provider: ClassProvider): T {
    const _class = provider.useClass;
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, _class) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", _class) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam ? this.resolve({ token: injectParam.token, scope: injectParam.scope?.scope }) : this.resolve({ token: paramType });
    });

    const instance = new _class(...injections);

    // Resolve property dependencies
    const propertyDependencies: Map<string | symbol, InjectMetaData> = Reflect.getMetadata(INJECT_PROPERTY_DEPENDENCY_KEY, _class) || new Map();
    propertyDependencies.forEach((dependency: any) => {
      instance[dependency.key] = this.resolve(dependency);
    });

    return instance;
  }

  private resolveFactoryProvider<T>(provider: FactoryProvider): T {
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, provider.useFactory) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", provider.useFactory) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam ? this.resolve({ token: injectParam.token, scope: injectParam.scope?.scope }) : this.resolve({ token: paramType });
    });

    return provider.useFactory(injections);
  }

  private isValueProvider(provider: Provider): provider is ValueProvider {
    return !!(provider as ValueProvider).useValue;
  }

  private isFactoryProvider(provider: Provider): provider is FactoryProvider {
    return !!(provider as FactoryProvider).useFactory;
  }

  private isClassProvider(provider: Provider): provider is ClassProvider {
    return !!(provider as ClassProvider).useClass;
  }

  private isExistProvider(provider: Provider): provider is ExistingProvider {
    return !!(provider as ExistingProvider).useExisting;
  }
}

export const NULL_INJECTOR = new NullInjector(NULL_DEPENDENCY_CONTAINER);
