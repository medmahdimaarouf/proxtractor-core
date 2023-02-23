import { ModuleDecoratorKeys } from "../configuration";
import { PrxChildModuleConfig, PrxRootModuleConfig } from "./config";

interface PrxModuleDecoratorOptions {
    decalration: Array<any>;
    imports: Array<any>;
    exports: Array<any>;
}
export function PrxModule(options: PrxModuleDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_DECLARATIONS_KEY, options.decalration, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_IMPORTS_KEY, options.imports, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_EXPORTS_KEY, options.exports, constructor);
    };
}

export class Module {
    static forRoot: (config: PrxRootModuleConfig) => Module;
    static forChild: (config: PrxChildModuleConfig) => Module;
}


export abstract class PrxDriverModule extends Module {
    abstract bootstrap();
}
//https://generic-ui.com/blog/angular-module-for-root-pattern
