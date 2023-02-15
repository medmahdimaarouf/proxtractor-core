import { ActionDecoratorKeys } from "../configuration";
import "reflect-metadata";
import { Target } from "puppeteer";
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
        Reflect.defineMetadata(ActionDecoratorKeys.ACTION_DECORATOR_SELECTOR_KEY, options.selector, constructor);
        Reflect.defineMetadata(ActionDecoratorKeys.ACTION_DECORATOR_PIPE_KEY, options.dataPipe, constructor);
    };
}

export function Option(options: ActionOptionDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        var classConstructor = target.constructor;
        let ActionOptions: any[] = Reflect.getMetadata(ActionDecoratorKeys.ACTION_DECORATOR_OPTIONS_KEY, classConstructor) || [];
        if (!options.name) options.name = property.toString();
        ActionOptions.push(options);

        Reflect.defineMetadata(ActionDecoratorKeys.ACTION_DECORATOR_OPTIONS_KEY, ActionOptions, classConstructor);
    };
}

export function DataSource(options: ActionDataSourceDecoratorOptions) {
    return function (c: any, v: any) {
    };
}

