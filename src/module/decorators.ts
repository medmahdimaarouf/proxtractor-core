import { Type } from "src/ioc/utils";

export const MODULE_DECORATOR_NAME_KEY = "module-name";
export const MODULE_DECORATOR_DECLARATIONS_KEY = "module-declarations";
export const MODULE_DECORATOR_INSTANCE_KEY = "instanceOf";
//export const MODULE_DECORATOR_IMPORTS_KEY = "module-imports";
//export const MODULE_DECORATOR_EXPORTS_KEY = "module-exports";
//export const MODULE_DECORATOR_DRIVER_KEY = 'module-driver';
export const MODULE_DECORATOR_OPTIONS_KEY = 'module-decorator-options';

export interface IModuleProvider{
    provider:Type
}

export interface ValueModuleProvider extends IModuleProvider{
    useValue:any
}

export interface ValueModuleProvider extends IModuleProvider{
    useValue:any
}

export interface FactoryModuleProvider extends IModuleProvider{
    useFactory:Function
}

export interface PrxModuleDecoratorOptions {
    decalration?: Array<any>;
    imports?: Array<any>;
    exports?: Array<any>;
    driver?: Object;
    providers?:Array<IModuleProvider>;
}

export function PrxModule(options: PrxModuleDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata(MODULE_DECORATOR_INSTANCE_KEY, "Module", constructor);
        Reflect.defineMetadata(MODULE_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(MODULE_DECORATOR_OPTIONS_KEY,options, constructor);
        //Reflect.defineMetadata(MODULE_DECORATOR_DECLARATIONS_KEY, options.decalration, constructor);
        //Reflect.defineMetadata(MODULE_DECORATOR_IMPORTS_KEY, options.imports, constructor);
        //Reflect.defineMetadata(MODULE_DECORATOR_EXPORTS_KEY, options.exports, constructor);
        //Reflect.defineMetadata(MODULE_DECORATOR_DRIVER_KEY, options.driver, constructor);

    };
}