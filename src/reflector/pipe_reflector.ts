import { DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, DATAPIPE_REFLECTOR_SELECTOR_KEY } from '../constants';
import { Reflection, Reflector } from './reflector';

export interface DataPipeAccumulatorReflection {
  name?: string;
  required?: boolean;
  default?: any;
  options?: Array<{ type: Object; value: any }>;
}
export interface DataPipeReflection extends Reflection {
  selector: string;
  accumulators: Map<any, DataPipeAccumulatorReflection>;
}

export class DataPipeReflector extends Reflector<DataPipeReflection> {
  reflect(): DataPipeReflection {
    return {
      type: 'DataPipe',
      selector: Reflect.getMetadata(DATAPIPE_REFLECTOR_SELECTOR_KEY, this.target),
      accumulators: Reflect.getMetadata(DATAPIPE_REFLECTOR_ACCUMULATORS_KEY, this.target),
    };
  }
}
