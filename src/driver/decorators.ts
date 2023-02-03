import * as DriverDecoratorKeys from "../configuration";

interface DriverDecoratorOptions {
    decalration: Array<any>;
    imports: Array<any>;
    exports: Array<any>;
}
export function Driver(options: DriverDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('name', constructor.name, constructor);
        Reflect.defineMetadata('decalration', options.decalration, constructor);
        Reflect.defineMetadata('imports', options.imports, constructor);
        Reflect.defineMetadata('exports', options.exports, constructor);
    };
}