export const INJECTABLE_DECORATOR_OPTIONS_KEY = 'injectable-options';

export interface InjectableDecoratorOptions{
    provideIn?:any;
}

export function Injectable(options?:InjectableDecoratorOptions){
    return function(constructor: Function){
        Reflect.defineMetadata("instanceOf", "Injectable", constructor);
        Reflect.defineMetadata(INJECTABLE_DECORATOR_OPTIONS_KEY,options || {provideIn:'root'},constructor)
    }
}