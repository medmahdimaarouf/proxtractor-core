export const DRIVER_DECORATOR_NAME_KEY = "driver-name";
export const DRIVER_DECORATOR_BASE_ACTION_KEY = "driver-base-action";
export const DRIVER_DECORATOR_AGENT_KEY = 'driver-agent';

interface DriverDecoratorOptions {
    agent: Object;
    baseAction?: Object;
}
export function PrxDriver(options: DriverDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata(DRIVER_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(DRIVER_DECORATOR_BASE_ACTION_KEY, options.baseAction, constructor);
        Reflect.defineMetadata(DRIVER_DECORATOR_AGENT_KEY, options.agent, constructor);
    };
}