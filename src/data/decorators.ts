import { DATAPIPE_DECORATOR_ACCUMULATORS_KEY } from "../../../proxtractor-core/dist";
import { DATAPIPE_REFLECTOR_SELECTOR_KEY, DataPipeAccumulatorReflection, REFLECTOR_TYPE_KEY } from "../reflector";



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
        Reflect.defineMetadata(REFLECTOR_TYPE_KEY, 'DataPipe', constructor)
        Reflect.defineMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, options.selector, constructor);
    };
}
/**
 * This decorator used for satitc arg name accumulation
 * @param options 
 * @returns 
 */

export function Accumulator(options: DataPipeAccumulatorMethodArgumentDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        let pipeAccumulators: Map<any,DataPipeAccumulatorReflection> = Reflect.getOwnMetadata(DATAPIPE_DECORATOR_ACCUMULATORS_KEY, target.constructor) || new Map();
        const dataPipeAccumulatorReflection:DataPipeAccumulatorReflection = {
            required:options.required,
            default:options.default,
            name:options.name ||  property.toString(),
            options:options.options
        }
        pipeAccumulators.set(property,dataPipeAccumulatorReflection);
        Reflect.defineMetadata(DATAPIPE_DECORATOR_ACCUMULATORS_KEY, pipeAccumulators, target.constructor);
    };
}

