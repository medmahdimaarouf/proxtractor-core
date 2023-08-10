import { IModuleProvider, ModuleFactoryProvider, ModuleValueProvider } from './decorators';

export class Module {
  static forRoot: (config: any) => Module;
  static forChild: (config: any) => Module;
}

export interface ModuleWithProvider<M> {
  module: M;
  providers: Array<Function | ModuleValueProvider | ModuleFactoryProvider>;
}

export * from './decorators';
//https://generic-ui.com/blog/angular-module-for-root-pattern

// https://stackoverflow.com/questions/52518125/workaround-for-accessing-class-type-arguments-in-static-method-in-typescript
