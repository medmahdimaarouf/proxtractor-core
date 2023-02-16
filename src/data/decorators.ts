
export interface DataPipeDecoratorOptions {
    name: string,
}

export interface DataPipeAccumulatorMethodArgumentDecoratorOptions {
    name?: string;
    required?: boolean;
    default?: any;
    options?: Array<{ type: Object, value: any }>
}

export function PrxDataPipe(options: DataPipeDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('instanceOf', 'DataPipe', constructor)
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
        var classConstructor = target.constructor;
        let taskOptions: any[] = Reflect.getMetadata('accumulators', classConstructor) || [];
        if (!options.name) options.name = property.toString();
        taskOptions.push(options);
        Reflect.defineMetadata('accumulators', taskOptions, classConstructor);
    };
}

