import * as DriverDecoratorKeys from "../configuration";

interface DriverDecoratorOptions {
    agent: Object;
    actions: Array<any>;
}
export function PrxDriver(options: DriverDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('name', constructor.name, constructor);
        Reflect.defineMetadata('actions', options.actions, constructor);
    };
}