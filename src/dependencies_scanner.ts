import {
  ACTION_REFLECTOR_SELECTOR_KEY,
  ACTION_WATERMARK,
  DATAPIPE_REFLECTOR_SELECTOR_KEY,
  INJECTABLE_WATERMARK,
  MODULE_REFLECTION_DECLARATIONS_KEY,
  MODULE_REFLECTION_EXPORTS_KEY,
  MODULE_REFLECTION_IMPORTS_KEY,
  MODULE_REFLECTION_PROVIDERS_KEY,
  MODULE_WATERMARK,
  ModuleWithProviders,
  PIPE_WATERMARK,
  Provider,
  REFLECTOR_TYPE_KEY,
  TASK_WATERMARK,
  Type
} from "@proxtractor/common";
import { InvalidProviderException, UnknownClassInModuleException } from "./errors/exceptions/invalid-module-class.exception";
import { ClassProvider, ExistingProvider, FactoryProvider, ValueProvider } from "./injector";
import { PrxContainer } from "./injector/container";
import { Module } from "./injector/module";
import { ModuleDefinition } from "./interfaces/modules/module-definition.interface";
import { MetaDataScanner } from "./metadata-scanner";

export interface DependencyNode {
  token: string;
  isExported: boolean;
}

export interface ModuleDependencyNode extends DependencyNode {
  ctr: Function;
}

export interface ClassDependencyNode {}

export class DependenciesScanner {
  private dependencies_tree: Map<string, DependencyNode> = new Map();

  constructor(private container: PrxContainer, private metaDataScanner: MetaDataScanner) {}

  async scan(moduleRef: ModuleDefinition) {
    const module = await this.scanModules(moduleRef);
    return module;
  }

  async scanModules(moduleDef: ModuleDefinition): Promise<Module> {
    console.log(`scanning  : ${moduleDef}`)
    if (this.isPromiseDynamicModule(moduleDef)) {
      moduleDef = await moduleDef;
    }
    const module: Module = this.isModuleWithProviders(moduleDef) ? this.container.insertModuleWithProviders(moduleDef) : this.container.insertModule(moduleDef);
    const imports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_IMPORTS_KEY, module.metatype) || [];
    const exports: Array<ModuleDefinition> = Reflect.getMetadata(MODULE_REFLECTION_EXPORTS_KEY, module.metatype) || [];
    for await(const importedModuleDef of imports) {
      const importedModule: Module = await this.scanModules(importedModuleDef);
      module.addImport(importedModule);
    }

    this.scanModuleProviders(module);
    this.scanModuleComponents(module);

    for (const exported of exports) {
    }
    module.status = "completed";
    return module;
  }

  scanModuleExports(module: Module) {
    //throw new Error("Method not implemented.");
  }

  scanModuleComponents(moduleRef: Module) {
    const declarations: Array<Type<any>> = Reflect.getMetadata(MODULE_REFLECTION_DECLARATIONS_KEY, moduleRef.metatype) || [];
    declarations.forEach((declaration) => {
      if (this.isDataPipe(declaration)) {
        moduleRef.addDataPipe(Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, declaration), declaration);
        //this.container.insertDataPipeToModule(declaration, moduleRef);}
      } else if (this.isAction(declaration)) {
        moduleRef.addAction(Reflect.getMetadata(ACTION_REFLECTOR_SELECTOR_KEY, declaration), declaration);
        // this.container.insertActionToModule(declaration, moduleRef);
      } else if (this.isTask(declaration)) {
        moduleRef.addTask(declaration);
        //this.container.insertTaskToModule(declaration, moduleRef);
      } else throw new UnknownClassInModuleException(moduleRef.metatype.name, declaration.name);
    });
  }

  scanModuleProviders(module: Module) {
    const providers: Array<Provider> = Reflect.getMetadata(MODULE_REFLECTION_PROVIDERS_KEY, module.metatype) || [];
    for (const provider of providers) {
      if (this.isInjectable(provider)) module.addInjectable(provider);
      else if (this.isValueProvider(provider)) module.addValueProvider(provider);
      else if (this.isClassProvider(provider)) module.addClassProvider(provider);
      else if (this.isFactoryProvider(provider)) module.addFactoryProvider(provider as any);
      else if (this.isExistProvider(provider)) module.addExistingProvider(provider);
      else throw new InvalidProviderException(provider);
    }
  }

  isTask(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == TASK_WATERMARK;
  }

  isAction(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == ACTION_WATERMARK;
  }

  isModule(metatype: Type<any>) {
    return Reflect.getMetadata(REFLECTOR_TYPE_KEY, metatype) == MODULE_WATERMARK;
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

  private isPromiseDynamicModule(obj: ModuleDefinition): obj is Promise<ModuleWithProviders> {
    return obj instanceof Promise;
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

  reflectModule(module: ModuleDefinition) {}
}

/*

async scanModule(moduleDef: ModuleDefinition, providers?: Array<Provider>): Promise<Module> {
    let moduleRef!: Type<any>;
    let dynamicModuleProviders: Array<Provider> = [];
    if (this.isDynamicModule(moduleDef)) {
      moduleRef = (moduleDef as DynamicModule).module;
      dynamicModuleProviders = (moduleDef as DynamicModule).providers || [];
    } else if (this.isPromiseDynamicModule(moduleDef)) {
      let dynamicModuleResolve: DynamicModule = await (moduleDef as Promise<DynamicModule>);
      moduleRef = dynamicModuleResolve.module;
      dynamicModuleProviders = dynamicModuleResolve.providers || [];
    } else {
      moduleRef = moduleDef;
    }

    if (!moduleDef || !this.isModule(moduleDef as Type<any>)) {
      throw new InvalidModuleException(moduleDef ? (moduleDef as Type<any>).name : "Unknown");
    }

    const { module: module, token: token } = dynamicModuleProviders.length ? this.container.insertModule(moduleRef) : this.container.insertDynamicModule(moduleRef);

    this.scanModuleProviders(moduleRef, dynamicModuleProviders, token);
    this.scanModuleImports(moduleRef, token);
    //this.scanModuleExports(moduleRef, token);
    module.status = "completed";
    return module;
  }

  */
