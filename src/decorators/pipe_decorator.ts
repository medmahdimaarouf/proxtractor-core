import { REFLECTOR_TYPE_KEY, DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, DATAPIPE_REFLECTOR_SELECTOR_KEY } from "../constants";
import { DataPipeAccumulatorReflection } from "../reflector";

export interface PipeDecoratorOptions {
  selector: string;
}

export interface PipeAccumulatorMethodArgumentDecoratorOptions {
  name?: string;
  required?: boolean;
  default?: any;
  options?: Array<{ type: Object; value: any }>;
}

export function PrxPipe(options: PipeDecoratorOptions):ClassDecorator {
  return function (constructor: Function) {
    Reflect.defineMetadata(REFLECTOR_TYPE_KEY, "DataPipe", constructor);
    Reflect.defineMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, options.selector, constructor);
  };
}
/**
 * This decorator used for satitc arg name accumulation
 * @param options
 * @returns
 */

export function Accumulator(options: PipeAccumulatorMethodArgumentDecoratorOptions): PropertyDecorator {
  return function (ctr, property) {
    let pipeAccumulators: Map<any, DataPipeAccumulatorReflection> = Reflect.getOwnMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, ctr.constructor) || new Map();
    const dataPipeAccumulatorReflection: DataPipeAccumulatorReflection = {
      required: options.required,
      default: options.default,
      name: options.name || property.toString(),
      options: options.options,
    };
    pipeAccumulators.set(property, dataPipeAccumulatorReflection);
    Reflect.defineMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, pipeAccumulators, ctr.constructor);
  };
}
