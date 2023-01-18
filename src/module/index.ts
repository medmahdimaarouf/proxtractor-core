
interface ModuleDecoratorOptions {
    decalration: Array<any>;
    imports: Array<any>;
    exports: Array<any>;
}
export function Module(options: ModuleDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('name', constructor.name, constructor);
        Reflect.defineMetadata('decalration', options.decalration, constructor);
        Reflect.defineMetadata('imports', options.imports, constructor);
        Reflect.defineMetadata('exports', options.exports, constructor);
    };
}