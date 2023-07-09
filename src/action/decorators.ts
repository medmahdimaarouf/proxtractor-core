import "reflect-metadata";

export const ACTION_DECORATOR_SELECTOR_KEY = 'action-selector';
export const ACTION_DECORATOR_PIPE_KEY = 'action-pipe-ref';
export const ACTION_DECORATOR_OPTIONS_KEY = 'action-options-array';
export const ACTION_DECORATOR_DRIVER_KEY = 'action-driver';
export const ACTION_DECORATOR_CLASSINSTANCE_VALUE_KEY = 'Action'
export const ACTION_DECORATOR_NAME_KEY = 'action-class-name';
export const ACTION_DECORATOR_MODULE_KEY = 'action-module';

export interface ActionDecoratorOptions {
    selector: string,
    dataPipe?: Object,
}

export interface ActionOptionDecoratorOptions {
    name: string;
    required?: boolean;
    default?: any
}

export interface ActionDataSourceDecoratorOptions {
    name: string;
}

export function PrxAction(options: ActionDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata("instanceOf", "Action", constructor);
        Reflect.defineMetadata(ACTION_DECORATOR_NAME_KEY,constructor.name,constructor)
        Reflect.defineMetadata(ACTION_DECORATOR_SELECTOR_KEY, options.selector, constructor);
        Reflect.defineMetadata(ACTION_DECORATOR_PIPE_KEY, options.dataPipe, constructor);
    };
}

export function Option(options: ActionOptionDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        let actionOptions: any[] = Reflect.getOwnMetadata(ACTION_DECORATOR_OPTIONS_KEY, target.constructor) || [];
        if (!options.name) options.name = property.toString();
        actionOptions.push(options);
        Reflect.defineMetadata(ACTION_DECORATOR_OPTIONS_KEY, actionOptions, target.constructor);
    };
}

export function DataSource(options: ActionDataSourceDecoratorOptions) {
    return function (c: any, v: any) {
    };
}

