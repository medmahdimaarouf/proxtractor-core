import { Reflection, Reflector } from "./reflector";

export const INJECTABLE_REFLECTION_PROVIDER_KEY = 'injectable-reflection-provider';

export interface InjectableReflection extends Reflection{
    provideIn:string|Function
}
export class InjectableReflector extends Reflector<InjectableReflection>{
    reflect(): InjectableReflection {
        return {
            type:'Provider',
            provideIn:Reflect.getMetadata(INJECTABLE_REFLECTION_PROVIDER_KEY,this.target)
        }
    }
}