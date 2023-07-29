import {
  REFLECTOR_TYPE_KEY,
  ACTION_REFLECTOR_SELECTOR_KEY,
  ACTION_REFLECTOR_OPTIONS_KEY,
  ActionReflector,
  ActionOptionReflection,
} from "../reflector";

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

export function PrxAction(options: ActionDecoratorOptions) {
  return function (constructor: Function) {
    Reflect.defineMetadata(REFLECTOR_TYPE_KEY, "Action", constructor);
    Reflect.defineMetadata(
      ACTION_REFLECTOR_SELECTOR_KEY,
      options.selector,
      constructor
    );
  };
}

export function Option(
  options: ActionOptionDecoratorOptions
): PropertyDecorator {
  return function (target: Function, property: any) {
    const actionReflector: ActionReflector = new ActionReflector(target);
    let actionOptions: Map<
      string,
      ActionOptionReflection
    > = actionReflector.reflect().options;
    let actionOptionReflection: ActionOptionReflection = {
      property: property,
      name: options.name || property.toString(),
      required: options.required,
      default: options.default,
    };
    actionOptions.set(property,actionOptionReflection);
    Reflect.defineMetadata(
      ACTION_REFLECTOR_OPTIONS_KEY,
      actionOptions,
      target.constructor
    );
  };
}
