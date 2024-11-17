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

  /**@todo Fix issue , this method doesn't work probably  */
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

}
