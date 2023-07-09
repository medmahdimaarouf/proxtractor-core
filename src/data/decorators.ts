export const DATAPIPE_DECORATOR_SELECTOR_KEY = "datapipe-selector";
export const DATAPIPE_DECORATOR_ACCUMULATORS_KEY = "datapipe-accumulators";
export const DATAPIPE_DECORATOR_NAME_KEY = "datapipe-name";
export const DATAPIPE_DECORATOR_MODULE_KEY = "datapipe-module";

export interface DataPipeDecoratorOptions {
    selector: string,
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
        Reflect.defineMetadata(DATAPIPE_DECORATOR_SELECTOR_KEY, options.selector, constructor);
        Reflect.defineMetadata(DATAPIPE_DECORATOR_NAME_KEY, constructor.name, constructor);
    };
}
/**
 * This decorator used for satitc arg name accumulation
 * @param options 
 * @returns 
 */

export function Accumulator(options: DataPipeAccumulatorMethodArgumentDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        let pipeAccumulators: any[] = Reflect.getOwnMetadata(DATAPIPE_DECORATOR_ACCUMULATORS_KEY, target.constructor) || [];
        if (!options.name) options.name = property.toString();
        pipeAccumulators.push(options);
        Reflect.defineMetadata(DATAPIPE_DECORATOR_ACCUMULATORS_KEY, pipeAccumulators, target.constructor);
    };
}

