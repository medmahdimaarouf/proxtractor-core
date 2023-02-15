import { ModuleDecoratorKeys } from "../configuration";
import { PrxChildModuleConfig, PrxRootModuleConfig } from "./config";

export class Module {
    static forRoot: (config: PrxRootModuleConfig) => Module;
    static forChild: (config: PrxChildModuleConfig) => Module;
}


export abstract class PrxDriverModule extends Module {
    abstract bootstrap();
}

export * from "./decorators";
export * from "./config";
//https://generic-ui.com/blog/angular-module-for-root-pattern
