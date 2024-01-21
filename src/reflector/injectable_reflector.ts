import { INJECTABLE_REFLECTION_PROVIDER_KEY } from 'src/constants';
import { Reflection, Reflector } from './reflector';


export interface InjectableReflection extends Reflection {
  provideIn: string | Function;
}
export class InjectableReflector extends Reflector<InjectableReflection> {
  reflect(): InjectableReflection {
    return {
      type: 'Provider',
      provideIn: Reflect.getMetadata(INJECTABLE_REFLECTION_PROVIDER_KEY, this.target),
    };
  }
}
