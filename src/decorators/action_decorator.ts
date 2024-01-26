import { ACTION_REFLECTOR_OPTIONS_KEY, ACTION_REFLECTOR_SELECTOR_KEY, REFLECTOR_TYPE_KEY } from '../constants';
import {  ActionReflector, ActionOptionReflection } from '../reflector';

export interface ActionDecoratorOptions {
  selector: string;
}

export interface ActionOptionDecoratorOptions {
  name: string;
  required?: boolean;
  default?: any;
}

export interface ActionDataSourceDecoratorOptions {
  name: string;
}

export function PrxAction(options: ActionDecoratorOptions):ClassDecorator  {
  return function (constructor: Function) {
    Reflect.defineMetadata(REFLECTOR_TYPE_KEY, 'Action', constructor);
    Reflect.defineMetadata(ACTION_REFLECTOR_SELECTOR_KEY, options.selector, constructor);
  };
}

export function Option(options: ActionOptionDecoratorOptions): PropertyDecorator {
  return function (ctr: Function, property: any) {
    const actionReflector: ActionReflector = new ActionReflector(ctr);
    let actionOptions: Map<string, ActionOptionReflection> = actionReflector.reflect().options;
    let actionOptionReflection: ActionOptionReflection = {
      property: property,
      name: options.name || property.toString(),
      required: options.required,
      default: options.default,
    };
    actionOptions.set(property, actionOptionReflection);
    Reflect.defineMetadata(ACTION_REFLECTOR_OPTIONS_KEY, actionOptions, ctr.constructor);
  };
}
