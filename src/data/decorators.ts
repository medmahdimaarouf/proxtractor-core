
export interface DataPipeDecoratorOptions {
    name: string,
}

export interface DataPipeAccumulatorMethodArgumentDecoratorOptions {
    name: string;
    required: boolean;
    default?: any
}

export function DataPipe(options: DataPipeDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('name', options.name, constructor);
    };
}
/**
 * This decorator used for satitc arg name accumulation
 * @param options 
 * @returns 
 */

export function Accumulator(options: DataPipeAccumulatorMethodArgumentDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        /* var classConstructor = target.constructor;
         let taskOptions: any[] = Reflect.getMetadata('options', classConstructor) || [];
         if (!options.name) options.name = property.toString();
         taskOptions.push(options);
 
         Reflect.defineMetadata('options', taskOptions, classConstructor);
        */
    };
}

