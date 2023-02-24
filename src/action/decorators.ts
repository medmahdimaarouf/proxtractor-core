import { ActionDecoratorKeys } from "../configuration";
import "reflect-metadata";
import { Target } from "puppeteer";
import { BaseAction } from ".";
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
        let actionOptions: any[] = Reflect.getOwnMetadata(ActionDecoratorKeys.ACTION_DECORATOR_OPTIONS_KEY, target.constructor) || [];
        if (!options.name) options.name = property.toString();
        actionOptions.push(options);
        Reflect.defineMetadata(ActionDecoratorKeys.ACTION_DECORATOR_OPTIONS_KEY, actionOptions, target.constructor);
    };
}

export function DataSource(options: ActionDataSourceDecoratorOptions) {
    return function (c: any, v: any) {
    };
}

