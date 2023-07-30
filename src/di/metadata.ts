import { REFLECTOR_TYPE_KEY } from "core/reflector";
import { Injector } from "./injector";

export const INJECTABLE_REFLECTION_OPTIONS_KEY = 'injectable-options';

export interface InjectableDecoratorOptions {
  provideIn?: string | object;
}

export function Inject(token: string | Object) {
  return function (constructor: Function) {};
}

export function Optional() {
  return function (constructor: Function) {};
}

export function Injectable(options?:InjectableDecoratorOptions){
    return function(constructor: Function){
        Reflect.defineMetadata(REFLECTOR_TYPE_KEY, "Injectable", constructor);
        Reflect.defineMetadata(INJECTABLE_REFLECTION_OPTIONS_KEY,options || {provideIn:'root'},constructor);
        if((options || {}).provideIn == 'root')Injector.root.register(constructor.name,constructor);
    }
}