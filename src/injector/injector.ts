import { ClassProvider, ExistingProvider, FactoryProvider, INJECT_CONSTRCUTOR_DEPENDENCY_KEY, INJECT_METHOD_DEPENDENCY_KEY, INJECT_PROPERTY_DEPENDENCY_KEY, InjectionScope, InjectMetaData, Provider, Scope, ValueProvider } from "@proxtractor/common";
import { Type } from "./facade/type";
import { InjectionToken } from "./injection_token";
import { ClassDependencyContainer, DependencyContainer, NULL_DEPENDENCY_CONTAINER, ProviderDependencyContainer } from "./instance-wrapper";
import { Module } from "./module";

export abstract class Injector<C extends DependencyContainer> {
  value: any;
  constructor(protected readonly container: C) { }
  resolveAll<T = any>(dependencies: Array<{ token?: InjectionToken<T>; scope?: Scope; optional?: boolean }>): Array<T> {
    return dependencies?.map((options) => this.resolve(options)!);
  }
  abstract resolve<T>(options?: { token?: InjectionToken<T>; scope?: Scope; optional?: boolean }): T | null;
}

export class NullInjector extends Injector<any> {
  resolve<T>(params?: { token?: InjectionToken<T>; scope?: Scope; optional?: boolean }): T {
    if (!params?.optional) return undefined as any;
    else throw new Error(`Null Injector found`);
  }
}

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
      const injector = this.container.getInjector(injectParam?.token || paramType);
      if (injector === NULL_INJECTOR && !!injectParam?.scope?.optional) return undefined;
      else if (injector === NULL_INJECTOR) throw new Error(`Null injector found in ${_class.name} constructor parametres [${index}] ${paramType.name}`);
      else
        return injector.resolve(
          !!injectParam
            ? {
              token: injectParam.token,
              scope: injectParam.scope?.scope,
              optional: injectParam.scope?.optional || (injectParam.scope?.skipSelf && paramType === _class),
            }
            : { token: paramType }
        );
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

export class ProviderInjector extends Injector<ProviderDependencyContainer> {
  resolve<T>(options?: { token?: InjectionToken<T>; scope?: Scope; optional?: boolean }): T {
    if (!options?.token) {
      if (options?.scope == Scope.REQUEST) return this.createInstance();
      else {
        if (!this.value) this.value = this.createInstance();
        return this.value;
      }
    }
    const injector: Injector<DependencyContainer> = this.container.getInjector(options.token);
    if (injector === NULL_INJECTOR && !options.optional) throw new Error(`Null injector found for ${(options.token as Type<any>).name || options.token.toString()} in ${(this.container.host as Module).name}`);
    else return injector.resolve({ scope: options.scope, optional: options.optional })!;
  }

  private createInstance<T>(): T {
    if (this.isValueProvider(this.container.dependency)) return this.resolveValueProvider(this.container.dependency);
    else if (this.isClassProvider(this.container.dependency)) return this.resolveClassProvider(this.container.dependency);
    else if (this.isFactoryProvider(this.container.dependency)) return this.resolveFactoryProvider(this.container.dependency);
    else if (this.isExistProvider(this.container.dependency)) return this.resolveExisingProvider(this.container.dependency);
    else return this.resolveInjectableProvider(this.container.dependency);
  }

  private resolveInjectableProvider<T>(provider: Type<any>): T {
    const _class = provider;
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, _class) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", _class) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      const injector = this.container.getInjector(injectParam?.token || paramType);
      if (injector === NULL_INJECTOR && !!injectParam?.scope?.optional) return undefined;
      else if (injector === NULL_INJECTOR) throw new Error(`Null injector found in ${_class.name} constructor parametres [${index}] ${paramType.name}`);
      else
        return injector.resolve(
          !!injectParam
            ? {
              token: injectParam.token,
              scope: injectParam.scope?.scope,
              optional: injectParam.scope?.optional || (injectParam.scope?.skipSelf && paramType === _class),
            }
            : { token: paramType }
        );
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

  private resolveFactoryProvider<T>(provider: FactoryProvider): T {
    const injectedParams: Map<number, InjectMetaData> = Reflect.getMetadata(INJECT_CONSTRCUTOR_DEPENDENCY_KEY, provider.useFactory) || new Map();
    let constructorDependencies: Array<Type<any>> = Reflect.getMetadata("design:paramtypes", provider.useFactory) || [];

    const injections = constructorDependencies.map((paramType, index: number) => {
      const injectParam: InjectMetaData | undefined = injectedParams.get(index);
      return !!injectParam
        ? this.resolve({
          token: injectParam.token,
          scope: injectParam.scope?.scope,
          optional: injectParam.scope?.optional,
        })
        : this.resolve({ token: paramType });
    });

    return provider.useFactory(injections);
  }

  private resolveExisingProvider<T>(provider: ExistingProvider): T {
    return this.container.getInjector(provider.useExisting).resolve()!;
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
