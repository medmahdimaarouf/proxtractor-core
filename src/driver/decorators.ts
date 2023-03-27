import { DriverDecoratorKeys } from "../configuration";

interface DriverDecoratorOptions {
    agent: Object;
    baseAction?: Object;
}
export function PrxDriver(options: DriverDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata(DriverDecoratorKeys.DRIVER_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(DriverDecoratorKeys.DRIVER_DECORATOR_BASE_ACTION_KEY, options.baseAction, constructor);
        Reflect.defineMetadata(DriverDecoratorKeys.DRIVER_DECORATOR_AGENT_KEY, options.agent, constructor);
    };
}