import { Action, ActionMetaData, DataPipe, DataPipeMetaData, FactoryProvider, IDataModel, InitializableModule, InjectableMetaData, ModuleMetaData, Provider, RESSOURCES_PATH_PROVIDER_TOKEN, Scope, TaskMetaData, Type, ValueProvider } from "@proxtractor/common";
import { TaskBuilder, TaskTemplate } from "../builder";
import { TaskBuildException } from "../errors";
import { UuidFactory } from "../inspector/uuid-factory";
import { Router } from "../router";
import { RessourcesLoaderService } from "../services";
import { randomStringGenerator } from "../utils/random-string-generator.util";
import { Engine } from "./../engine";
import { InjectionToken } from "./injection_token";
import { Injector, NULL_INJECTOR, NullInjector } from "./injector";
import { ClassDependencyContainer, DependencyContainer, NULL_DEPENDENCY_CONTAINER, ProviderDependencyContainer } from "./instance-wrapper";
import { Injectable } from "./metadata";
import { ClassProvider, ExistingProvider } from "./provider";

export type ModuleStatus = "partial" | "completed";

export class Module extends ClassDependencyContainer<any> {
  private readonly _id: string;
  private readonly _providers = new Map<InjectionToken, ProviderDependencyContainer>();
  private readonly _injectables = new Map<InjectionToken, ClassDependencyContainer<Injectable>>();
  private readonly _actions = new Map<InjectionToken, ClassDependencyContainer<Action>>();
  private readonly _tasks = new Map<InjectionToken, ClassDependencyContainer<Type<any>>>();
  private readonly _pipes = new Map<InjectionToken, ClassDependencyContainer<DataPipe<IDataModel>>>();

  private readonly _imports = new Map<InjectionToken, Module>();
  private readonly _exports = new Set<InjectionToken>();

  private _token: InjectionToken;
  private _distance = 0;
  private _isGlobal = false;
  private _status: ModuleStatus;
  public exposeStatus: ModuleStatus = "partial";

  private readonly tasksTemplates: Map<InjectionToken, TaskTemplate> = new Map();
  private readonly internalProviders: Array<InjectionToken> = [Injector, Engine, RessourcesLoaderService, RESSOURCES_PATH_PROVIDER_TOKEN, Router];
  constructor(metaData: ModuleMetaData, host?: DependencyContainer) {
    super(metaData, host);
    this._id = this.generateUuid();
    this.registerInternalProviders();
    this.calculateDistance();
  }

  override get id(): string {
    return this._id;
  }

  get token(): InjectionToken {
    return this._token;
  }

  set token(token: InjectionToken) {
    this._token = token;
  }

  get name() {
    return this.metatype.name;
  }
  get status(): ModuleStatus {
    return this._status;
  }

  set status(status: ModuleStatus) {
    this._status = status;
  }

  get isGlobal() {
    return this._isGlobal;
  }

  get injectables(): Map<InjectionToken, DependencyContainer<any>> {
    return this._injectables;
  }

  get actions(): Map<InjectionToken, ClassDependencyContainer<Action>> {
    return this._actions;
  }

  get dataPipes(): Map<InjectionToken, ClassDependencyContainer<DataPipe<IDataModel>>> {
    return this._pipes;
  }

  get tasks(): Map<InjectionToken, ClassDependencyContainer<any>> {
    return this._tasks;
  }

  get exports(): Set<InjectionToken> {
    return this._exports;
  }

  get distance(): number {
    return this._distance;
  }

  get isModuleWithProvider(): boolean {
    return this.token === this.metatype;
  }

  set isGlobal(global: boolean) {
    this._isGlobal = global;
  }

  get providers(): Map<InjectionToken, ProviderDependencyContainer> {
    return this._providers;
  }

  get imports(): Map<InjectionToken, Module> {
    return this._imports;
  }



  public getProvider(token: InjectionToken): ProviderDependencyContainer | undefined {
    return this.providers.get(token);
  }

  public getInjectable(token: InjectionToken): DependencyContainer | undefined {
    return this.injectables.get(token);
  }

  public getAction(token: InjectionToken): ClassDependencyContainer<Action> | undefined {
    return this.actions.get(token);
  }

  public getDataPipe(token: InjectionToken): ClassDependencyContainer<DataPipe<IDataModel>> | undefined {
    return this.dataPipes.get(token);
  }

  public getTask(token: InjectionToken): ClassDependencyContainer | undefined {
    return this.tasks.get(token);
  }

  public getModule(token: InjectionToken): Module | undefined {
    return this.imports.get(token);
  }

  public getModuleImportByMetatype(metatype: Type<any>): Module | undefined {
    return Array.from(this.imports.values()).find((m) => m.metatype === metatype);
  }

  public getTaskTemplate(token: InjectionToken): TaskTemplate {
    return this.tasksTemplates.get(token)!;
  }

  public addInjectable(metaData: InjectableMetaData): InjectionToken {
    if (!this.injectables.has(metaData.ctr)) this.injectables.set(metaData.ctr, new ClassDependencyContainer(metaData, this));
    return metaData.ctr;
  }

  public addProvider(provider: Provider) {
    if (this.isValueProvider(provider)) this.addValueProvider(provider);
    else if (this.isClassProvider(provider)) this.addClassProvider(provider);
    else if (this.isFactoryProvider(provider)) this.addFactoryProvider(provider as any);
    else if (this.isExistProvider(provider)) this.addExistingProvider(provider);
  }

  public addValueProvider(valueProvider: ValueProvider): InjectionToken {
    if (!this.providers.has(valueProvider.provide)) this.providers.set(valueProvider.provide, new ProviderDependencyContainer(valueProvider, this));
    return valueProvider.provide;
  }

  public addExistingProvider(existingProvider: ExistingProvider): InjectionToken {
    if (!this.providers.has(existingProvider.provide)) this.providers.set(existingProvider.provide, new ProviderDependencyContainer(existingProvider, this));
    return existingProvider.provide;
  }
  public addFactoryProvider(factoryProvider: FactoryProvider): InjectionToken {
    if (!this.providers.has(factoryProvider.provide)) this.providers.set(factoryProvider.provide, new ProviderDependencyContainer(factoryProvider, this));
    return factoryProvider.provide;
  }
  public addClassProvider(classProvider: ClassProvider): InjectionToken {
    if (!this.providers.has(classProvider.provide)) this.providers.set(classProvider.provide, new ProviderDependencyContainer(classProvider, this));
    return classProvider.provide;
  }

  public addAction(metaData: ActionMetaData): InjectionToken {
    if (!this.actions.has(metaData.selector)) this.actions.set(metaData.selector, new ClassDependencyContainer(metaData, this));
    return metaData.selector;
  }

  public addDataPipe(metaData: DataPipeMetaData): InjectionToken {
    if (this.dataPipes.has(metaData.selector)) {
      //const actionWrapper = this.dataPipes.get(metaData.selector)!;
      //if (actionWrapper.metaType == metatype) throw new Error(`${metatype.name} and ${actionWrapper.metaType.name} has the same selector value ${selector}`);
      return metaData.selector;
    } else {
      this.dataPipes.set(metaData.selector, new ClassDependencyContainer(metaData, this));
      return metaData.selector;
    }
  }

  public addTask(metaData: TaskMetaData): InjectionToken {
    if (!this.tasks.has(metaData.ctr)) this.tasks.set(metaData.ctr, new ClassDependencyContainer(metaData, this));
    return metaData.ctr;
  }

  public async initialize(): Promise<any> {
    const instance: any = this.injector.resolve({ scope: Scope.DEFAULT });
    if (!!instance.init) {
      return (instance as InitializableModule).init(...this.injector.resolveMethodArgs("init"));
    }
  }

  public async buildTasks(success: (template: TaskTemplate) => void, onError?: (e: TaskBuildException) => void) {
    for await (const taskConainer of Array.from(this.tasks.values()).filter(t => t.host == this)) {
      const taskBuilder: TaskBuilder = new TaskBuilder(taskConainer.host as Module);
      const taskMetaData: TaskMetaData = (taskConainer.metadata as TaskMetaData);
      await taskBuilder.build(
        taskMetaData,
        (template) => {
          this.tasksTemplates.set(taskMetaData.ctr, template);
          success(template);
        },
        (error) => {
          if (onError) onError(new TaskBuildException(taskMetaData.ctr.name, taskMetaData.template, this.name, error.message));
        }
      );
    }
  }

  public isCoreProvider(token: InjectionToken): boolean {
    return this.internalProviders.includes(token);
  }

  public isOwnDependecy(token: InjectionToken): boolean {
    return this.get(token)?.host === this;
  }

  public getInjector(token: InjectionToken): Injector<DependencyContainer> | NullInjector {
    if (this.providers.has(token)) return this.providers.get(token)!.injector;
    else if (this.injectables.has(token)) {
      return this.injectables.get(token)!.injector;
    } else if (this.actions.has(token)) {
      return this.actions.get(token)!.injector;
    } else if (this.dataPipes.has(token)) {
      return this.dataPipes.get(token)!.injector;
    } else if (this.tasks.has(token)) {
      return this.tasks.get(token)!.injector;
    } else if (!this.isGlobal) return this.host.get(token)?.injector || NULL_INJECTOR;
    else return NULL_INJECTOR;
  }

  public get(token: InjectionToken): DependencyContainer | undefined {
    if (this.providers.has(token)) return this.providers.get(token)!;
    else if (this.injectables.has(token)) {
      return this.injectables.get(token)!;
    } else if (this.actions.has(token)) {
      return this.actions.get(token)!;
    } else if (this.dataPipes.has(token)) {
      return this.dataPipes.get(token)!;
    } else if (this.tasks.has(token)) {
      return this.tasks.get(token)!;
    } else if (!this.isGlobal) return this.host.get(token);
    else return undefined;
  }

  public hasModule(metatype: Type<any>) {
    return this.imports.has(metatype);
  }

  public createInstances() {
    for (const provider of this.providers.values()) {
      provider.injector.resolve({ scope: Scope.DEFAULT });
    }
    for (const injectable of this.injectables.values()) {
      injectable.injector.resolve({ scope: Scope.DEFAULT });
    }
  }

  public addImport(module: Module) {
    if (!this.getModuleImportByMetatype(module.metatype)) this.imports.set(module.token, module);
    else throw new Error(`Duplicated module import ${module.name} in ${this.name} module`);
  }

  public addExport(module: Module) {
    this.exports.add(module.token);
  }

  private registerInternalProviders() {
    this.addValueProvider({
      provide: Injector,
      useValue: this.injector,
    });

    this.addValueProvider({
      provide: RESSOURCES_PATH_PROVIDER_TOKEN,
      useValue: './ressources'
    });

    this.addInjectable({
      ctr: RessourcesLoaderService,
      type: 'injectable',
      host: '',
      injects: {
        constructor: new Map(),
        properties: new Map(),
      }
    });
    this.addValueProvider({
      provide: Engine,
      useValue: new Engine(this),
    })
    //this.providers.set(Injector, new ProviderDependencyContainer({ provide: Injector, useValue: this.injector }));
    // this.providers.set(Engine, new ProviderDependencyContainer({ provide: Engine, useValue: new Engine(this) }));
    //this.providers.set(RessourcesLoaderService, new ProviderDependencyContainer({ provide: Engine, useValue: new RessourcesLoaderService() }));
    //this.providers.set(Router, new ProviderDependencyContainer({ provide: Engine, useValue: new Router(this) }));
  }

  private isValueProvider(provider: Provider): provider is ValueProvider {
    return !!(provider as ValueProvider).useValue;
  }

  private isFactoryProvider(provider: Provider): boolean /*provider is FactoryProvider*/ {
    return !!(provider as FactoryProvider).useFactory;
  }

  private isClassProvider(provider: Provider): provider is ClassProvider {
    return !!(provider as ClassProvider).useClass;
  }

  private isExistProvider(provider: Provider): provider is ExistingProvider {
    return !!(provider as ExistingProvider).useExisting;
  }

  private calculateDistance(): void {
    this._distance = 0;
    let host: DependencyContainer = this;
    while (host && host != NULL_DEPENDENCY_CONTAINER) {
      this._distance++;
      host = host.host;
    }
  }

  private generateUuid(): string {
    const prefix = "M_";
    const key = this.name?.toString() ?? this.token?.toString();
    return key ? UuidFactory.get(`${prefix}_${key}`) : randomStringGenerator();
  }

  /*
    public addCoreProviders() {
      this.addModuleAsProvider();
      this.addModuleRef();
      this.addApplicationConfig();
    }
  
    public addModuleRef() {
      const moduleRef = this.createModuleReferenceType();
      this._providers.set(
        ModuleRef,
        new InstanceWrapper({
          token: ModuleRef,
          name: ModuleRef.name,
          metatype: ModuleRef as any,
          isResolved: true,
          instance: new moduleRef(),
          host: this,
        }),
      );
    }
  
    public addModuleAsProvider() {
      this._providers.set(
        this._metatype,
        new InstanceWrapper({
          token: this._metatype,
          name: this._metatype.name,
          metatype: this._metatype,
          isResolved: false,
          instance: null,
          host: this,
        }),
      );
    }
  
    public addApplicationConfig() {
      this._providers.set(
        ApplicationConfig,
        new InstanceWrapper({
          token: ApplicationConfig,
          name: ApplicationConfig.name,
          isResolved: true,
          instance: this.container.applicationConfig,
          host: this,
        }),
      );
    }
    
  
    public addInjectable<T extends Injectable>(
      injectable: Provider,
      enhancerSubtype: EnhancerSubtype,
      host?: Type<T>,
    ) {
      if (this.isCustomProvider(injectable)) {
        return this.addCustomProvider(
          injectable,
          this._injectables,
          enhancerSubtype,
        );
      }
      let instanceWrapper = this.injectables.get(injectable);
      if (!instanceWrapper) {
        instanceWrapper = new InstanceWrapper({
          token: injectable,
          name: injectable.name,
          metatype: injectable,
          instance: null,
          isResolved: false,
          scope: getClassScope(injectable),
          durable: isDurable(injectable),
          subtype: enhancerSubtype,
          host: this,
        });
        this._injectables.set(injectable, instanceWrapper);
      }
      if (host) {
        const hostWrapper =
          this._controllers.get(host) || this._providers.get(host);
        hostWrapper && hostWrapper.addEnhancerMetadata(instanceWrapper);
      }
      return instanceWrapper;
    }
  
    public addProvider(provider: Provider): InjectionToken;
    public addProvider(
      provider: Provider,
      enhancerSubtype: EnhancerSubtype,
    ): InjectionToken;
    public addProvider(provider: Provider, enhancerSubtype?: EnhancerSubtype) {
      if (this.isCustomProvider(provider)) {
        if (this.isEntryProvider(provider.provide)) {
          this._entryProviderKeys.add(provider.provide);
        }
        return this.addCustomProvider(provider, this._providers, enhancerSubtype);
      }
  
      this._providers.set(
        provider,
        new InstanceWrapper({
          token: provider,
          name: (provider as Type<Injectable>).name,
          metatype: provider as Type<Injectable>,
          instance: null,
          isResolved: false,
          scope: getClassScope(provider),
          durable: isDurable(provider),
          host: this,
        }),
      );
  
      if (this.isEntryProvider(provider)) {
        this._entryProviderKeys.add(provider);
      }
  
      return provider as Type<Injectable>;
    }
  
    public isCustomProvider(
      provider: Provider,
    ): provider is
      | ClassProvider
      | FactoryProvider
      | ValueProvider
      | ExistingProvider {
      return !isNil(
        (
          provider as
            | ClassProvider
            | FactoryProvider
            | ValueProvider
            | ExistingProvider
        ).provide,
      );
    }
  
    public addCustomProvider(
      provider:
        | ClassProvider
        | FactoryProvider
        | ValueProvider
        | ExistingProvider,
      collection: Map<Function | string | symbol, any>,
      enhancerSubtype?: EnhancerSubtype,
    ) {
      if (this.isCustomClass(provider)) {
        this.addCustomClass(provider, collection, enhancerSubtype);
      } else if (this.isCustomValue(provider)) {
        this.addCustomValue(provider, collection, enhancerSubtype);
      } else if (this.isCustomFactory(provider)) {
        this.addCustomFactory(provider, collection, enhancerSubtype);
      } else if (this.isCustomUseExisting(provider)) {
        this.addCustomUseExisting(provider, collection, enhancerSubtype);
      }
      return provider.provide;
    }
  
    public isCustomClass(provider: any): provider is ClassProvider {
      return !isUndefined((provider as ClassProvider).useClass);
    }
  
    public isCustomValue(provider: any): provider is ValueProvider {
      return (
        isObject(provider) &&
        Object.prototype.hasOwnProperty.call(provider, 'useValue')
      );
    }
  
    public isCustomFactory(provider: any): provider is FactoryProvider {
      return !isUndefined((provider as FactoryProvider).useFactory);
    }
  
    public isCustomUseExisting(provider: any): provider is ExistingProvider {
      return !isUndefined((provider as ExistingProvider).useExisting);
    }
  
    public isDynamicModule(exported: any): exported is DynamicModule {
      return exported && exported.module;
    }
  
    public addCustomClass(
      provider: ClassProvider,
      collection: Map<InjectionToken, InstanceWrapper>,
      enhancerSubtype?: EnhancerSubtype,
    ) {
      let { scope, durable } = provider;
  
      const { useClass } = provider;
      if (isUndefined(scope)) {
        scope = getClassScope(useClass);
      }
      if (isUndefined(durable)) {
        durable = isDurable(useClass);
      }
  
      const token = provider.provide;
      collection.set(
        token,
        new InstanceWrapper({
          token,
          name: useClass?.name || useClass,
          metatype: useClass,
          instance: null,
          isResolved: false,
          scope,
          durable,
          host: this,
          subtype: enhancerSubtype,
        }),
      );
    }
  
    public addCustomValue(
      provider: ValueProvider,
      collection: Map<Function | string | symbol, InstanceWrapper>,
      enhancerSubtype?: EnhancerSubtype,
    ) {
      const { useValue: value, provide: providerToken } = provider;
      collection.set(
        providerToken,
        new InstanceWrapper({
          token: providerToken,
          name: (providerToken as Function)?.name || providerToken,
          metatype: null,
          instance: value,
          isResolved: true,
          async: value instanceof Promise,
          host: this,
          subtype: enhancerSubtype,
        }),
      );
    }
  
    public addCustomFactory(
      provider: FactoryProvider,
      collection: Map<Function | string | symbol, InstanceWrapper>,
      enhancerSubtype?: EnhancerSubtype,
    ) {
      const {
        useFactory: factory,
        inject,
        scope,
        durable,
        provide: providerToken,
      } = provider;
  
      collection.set(
        providerToken,
        new InstanceWrapper({
          token: providerToken,
          name: (providerToken as Function)?.name || providerToken,
          metatype: factory as any,
          instance: null,
          isResolved: false,
          inject: inject || [],
          scope,
          durable,
          host: this,
          subtype: enhancerSubtype,
        }),
      );
    }
  
    public addCustomUseExisting(
      provider: ExistingProvider,
      collection: Map<Function | string | symbol, InstanceWrapper>,
      enhancerSubtype?: EnhancerSubtype,
    ) {
      const { useExisting, provide: providerToken } = provider;
      collection.set(
        providerToken,
        new InstanceWrapper({
          token: providerToken,
          name: (providerToken as Function)?.name || providerToken,
          metatype: (instance => instance) as any,
          instance: null,
          isResolved: false,
          inject: [useExisting],
          host: this,
          isAlias: true,
          subtype: enhancerSubtype,
        }),
      );
    }
  
    public addExportedProvider(
      provider: Provider | string | symbol | DynamicModule,
    ) {
      const addExportedUnit = (token: InjectionToken) =>
        this._exports.add(this.validateExportedProvider(token));
  
      if (this.isCustomProvider(provider as any)) {
        return this.addCustomExportedProvider(provider as any);
      } else if (isString(provider) || isSymbol(provider)) {
        return addExportedUnit(provider);
      } else if (this.isDynamicModule(provider)) {
        const { module: moduleClassRef } = provider;
        return addExportedUnit(moduleClassRef);
      }
      addExportedUnit(provider as Type<any>);
    }
  
    public addCustomExportedProvider(
      provider:
        | FactoryProvider
        | ValueProvider
        | ClassProvider
        | ExistingProvider,
    ) {
      const provide = provider.provide;
      if (isString(provide) || isSymbol(provide)) {
        return this._exports.add(this.validateExportedProvider(provide));
      }
      this._exports.add(this.validateExportedProvider(provide));
    }
  
    public validateExportedProvider(token: InjectionToken) {
      if (this._providers.has(token)) {
        return token;
      }
      const imports = iterate(this._imports.values())
        .filter(item => !!item)
        .map(({ metatype }) => metatype)
        .filter(metatype => !!metatype)
        .toArray();
  
      if (!imports.includes(token as Type<unknown>)) {
        const { name } = this.metatype;
        const providerName = isFunction(token) ? (token as Function).name : token;
        throw new UnknownExportException(providerName as string, name);
      }
      return token;
    }
  
    public addController(controller: Type<Controller>) {
      this._controllers.set(
        controller,
        new InstanceWrapper({
          token: controller,
          name: controller.name,
          metatype: controller,
          instance: null,
          isResolved: false,
          scope: getClassScope(controller),
          durable: isDurable(controller),
          host: this,
        }),
      );
  
      this.assignControllerUniqueId(controller);
    }
  
    public assignControllerUniqueId(controller: Type<Controller>) {
      Object.defineProperty(controller, CONTROLLER_ID_KEY, {
        enumerable: false,
        writable: false,
        configurable: true,
        value: randomStringGenerator(),
      });
    }
  
    public addImport(moduleRef: Module) {
      this._imports.add(moduleRef);
    }

  
    public replace(toReplace: InjectionToken, options: any) {
      if (options.isProvider && this.hasProvider(toReplace)) {
        const originalProvider = this._providers.get(toReplace);
  
        return originalProvider.mergeWith({ provide: toReplace, ...options });
      } else if (!options.isProvider && this.hasInjectable(toReplace)) {
        const originalInjectable = this._injectables.get(toReplace);
  
        return originalInjectable.mergeWith({
          provide: toReplace,
          ...options,
        });
      }
    }
  
    public hasProvider(token: InjectionToken): boolean {
      return this._providers.has(token);
    }
  
    public hasInjectable(token: InjectionToken): boolean {
      return this._injectables.has(token);
    }
  
    public getProviderByKey<T = any>(name: InjectionToken): InstanceWrapper<T> {
      return this._providers.get(name) as InstanceWrapper<T>;
    }
  
    public getProviderById<T = any>(id: string): InstanceWrapper<T> | undefined {
      return Array.from(this._providers.values()).find(
        item => item.id === id,
      ) as InstanceWrapper<T>;
    }
  
    public getControllerById<T = any>(
      id: string,
    ): InstanceWrapper<T> | undefined {
      return Array.from(this._controllers.values()).find(
        item => item.id === id,
      ) as InstanceWrapper<T>;
    }
  
    public getInjectableById<T = any>(
      id: string,
    ): InstanceWrapper<T> | undefined {
      return Array.from(this._injectables.values()).find(
        item => item.id === id,
      ) as InstanceWrapper<T>;
    }
  
    public getMiddlewareById<T = any>(
      id: string,
    ): InstanceWrapper<T> | undefined {
      return Array.from(this._middlewares.values()).find(
        item => item.id === id,
      ) as InstanceWrapper<T>;
    }
  
    public getNonAliasProviders(): Array<
      [InjectionToken, InstanceWrapper<Injectable>]
    > {
      return [...this._providers].filter(([_, wrapper]) => !wrapper.isAlias);
    }
  
    public createModuleReferenceType(): Type<ModuleRef> {
      const self = this;
      return class extends ModuleRef {
        constructor() {
          super(self.container);
        }
  
        public get<TInput = any, TResult = TInput>(
          typeOrToken: Type<TInput> | string | symbol,
          options: ModuleRefGetOrResolveOpts = {},
        ): TResult | Array<TResult> {
          options.strict ??= true;
          options.each ??= false;
  
          return this.find<TInput, TResult>(
            typeOrToken,
            options.strict
              ? {
                  moduleId: self.id,
                  each: options.each,
                }
              : options,
          );
        }
  
        public resolve<TInput = any, TResult = TInput>(
          typeOrToken: Type<TInput> | string | symbol,
          contextId = createContextId(),
          options: ModuleRefGetOrResolveOpts = {},
        ): Promise<TResult | Array<TResult>> {
          options.strict ??= true;
          options.each ??= false;
  
          return this.resolvePerContext<TInput, TResult>(
            typeOrToken,
            self,
            contextId,
            options,
          );
        }
  
        public async create<T = any>(
          type: Type<T>,
          contextId?: ContextId,
        ): Promise<T> {
          if (!(type && isFunction(type) && type.prototype)) {
            throw new InvalidClassException(type);
          }
          return this.instantiateClass<T>(type, self, contextId);
        }
      };
    }
  
    private isEntryProvider(metatype: InjectionToken): boolean {
      return typeof metatype === 'function'
        ? !!Reflect.getMetadata(ENTRY_PROVIDER_WATERMARK, metatype)
        : false;
    }
    */
}
