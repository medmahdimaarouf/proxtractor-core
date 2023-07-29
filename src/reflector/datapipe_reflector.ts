import { Reflection, Reflector } from "./reflector";

export const DATAPIPE_REFLECTOR_SELECTOR_KEY = "datapipe-selector";
export const DATAPIPE_REFLECTOR_ACCUMULATORS_KEY = "datapipe-accumulators";

export interface DataPipeAccumulatorReflection{
    name?: string;
    required?: boolean;
    default?: any;
    options?: Array<{ type: Object, value: any }>
}
export interface DataPipeReflection extends Reflection{
    selector:string
    accumulators:Map<any,DataPipeAccumulatorReflection>,
}

export class DataPipeReflector extends Reflector<DataPipeReflection>{
    reflect(): DataPipeReflection {
       return {
        type:'DataPipe',
        selector:Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY,this.target),
        accumulators:Reflect.getMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY,this.target)
       }
    }

}