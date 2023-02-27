import { DriverDecoratorKeys } from "../configuration";

interface DriverDecoratorOptions {
    agent: Object;
    actions: Array<any>;
}
export function PrxDriver(options: DriverDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata(DriverDecoratorKeys.DRIVER_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(DriverDecoratorKeys.DRIVER_DECORATOR_ACTIONS_KEY, options.actions, constructor);
        Reflect.defineMetadata(DriverDecoratorKeys.DRIVER_DECORATOR_AGENT_KEY, options.agent, constructor);
    };
}