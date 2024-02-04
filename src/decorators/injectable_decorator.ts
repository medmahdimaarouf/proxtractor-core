import { INJECTABLE_REFLECTION_OPTIONS_KEY, INJECTABLE_WATERMARK, REFLECTOR_TYPE_KEY } from "../constants";

export interface InjectableDecoratorOptions {
  providIn: string;
}

export function PrxInjectable(options?: InjectableDecoratorOptions):ClassDecorator  {
  return function (constructor: Function) {
    Reflect.defineMetadata(INJECTABLE_WATERMARK, true, constructor);
    Reflect.defineMetadata(INJECTABLE_REFLECTION_OPTIONS_KEY, options, constructor);
  };
}

export function Optional(): PropertyDecorator & ParameterDecorator {
  return (target: object, key: string | symbol | undefined, index?: number) => {
   /* if (!isUndefined(index)) {
      const args = Reflect.getMetadata(OPTIONAL_DEPS_METADATA, target) || [];
      Reflect.defineMetadata(OPTIONAL_DEPS_METADATA, [...args, index], target);
      return;
    }
    const properties =
      Reflect.getMetadata(
        OPTIONAL_PROPERTY_DEPS_METADATA,
        target.constructor,
      ) || [];
    Reflect.defineMetadata(
      OPTIONAL_PROPERTY_DEPS_METADATA,
      [...properties, key],
      target.constructor,
    );*/
  };
}