import { DataPipeDecoratorKeys } from "../configuration";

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
        Reflect.defineMetadata(DataPipeDecoratorKeys.DATAPIPE_DECORATOR_SELECTOR_KEY, options.selector, constructor);
    };
}
/**
 * This decorator used for satitc arg name accumulation
 * @param options 
 * @returns 
 */

export function Accumulator(options: DataPipeAccumulatorMethodArgumentDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        let pipeAccumulators: any[] = Reflect.getOwnMetadata(DataPipeDecoratorKeys.DATAPIPE_DECORATOR_ACCUMULATORS_KEY, target.constructor) || [];
        if (!options.name) options.name = property.toString();
        pipeAccumulators.push(options);
        Reflect.defineMetadata(DataPipeDecoratorKeys.DATAPIPE_DECORATOR_ACCUMULATORS_KEY, pipeAccumulators, target.constructor);
    };
}

