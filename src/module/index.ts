import { PrxChildModuleConfig, PrxRootModuleConfig } from "./config";

interface PrxModuleDecoratorOptions {
    decalration: Array<any>;
    imports: Array<any>;
    exports: Array<any>;
}
export function PrxModule(options: PrxModuleDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('name', constructor.name, constructor);
        Reflect.defineMetadata('decalration', options.decalration, constructor);
        Reflect.defineMetadata('imports', options.imports, constructor);
        Reflect.defineMetadata('exports', options.exports, constructor);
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
