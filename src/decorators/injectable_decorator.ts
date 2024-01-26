import { INJECTABLE_REFLECTION_OPTIONS_KEY, REFLECTOR_TYPE_KEY } from "../constants";

export interface InjectableDecoratorOptions {
  providIn: string;
}

export function PrxInjectable(options: InjectableDecoratorOptions):ClassDecorator  {
  return function (constructor: Function) {
    Reflect.defineMetadata(REFLECTOR_TYPE_KEY, "Injectable", constructor);
    Reflect.defineMetadata(INJECTABLE_REFLECTION_OPTIONS_KEY, options, constructor);
  };
}