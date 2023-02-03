import { DecoratorsConfig } from "../configuration"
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

export function Action(options: ActionDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata(DecoratorsConfig.ActionDecoratorKeys.ACTION_DECORATOR_SELECTOR_KEY, options.selector, constructor);
        Reflect.defineMetadata(DecoratorsConfig.ActionDecoratorKeys.ACTION_DECORATOR_PIPE_KEY, options.dataPipe, constructor);
    };
}

export function Option(options: ActionOptionDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        var classConstructor = target.constructor;
        let ActionOptions: any[] = Reflect.getMetadata(DecoratorsConfig.ActionDecoratorKeys.ACTION_DECORATOR_OPTIONS_KEY, classConstructor) || [];
        if (!options.name) options.name = property.toString();
        ActionOptions.push(options);

        Reflect.defineMetadata(DecoratorsConfig.ActionDecoratorKeys.ACTION_DECORATOR_OPTIONS_KEY, ActionOptions, classConstructor);
    };
}

export function DataSource(options: ActionDataSourceDecoratorOptions) {
    return function (c: any, v: any) {
    };
}

