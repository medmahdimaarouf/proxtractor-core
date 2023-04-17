import { ModuleDecoratorKeys } from "../configuration";

interface PrxModuleDecoratorOptions {
    decalration?: Array<any>;
    imports?: Array<any>;
    exports?: Array<any>;
    driver?: Object;
}

export function PrxModule(options: PrxModuleDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata("instanceOf", "Module", constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_DECLARATIONS_KEY, options.decalration, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_IMPORTS_KEY, options.imports, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_EXPORTS_KEY, options.exports, constructor);
        Reflect.defineMetadata(ModuleDecoratorKeys.MODULE_DECORATOR_DRIVER_KEY, options.driver, constructor);

    };
}