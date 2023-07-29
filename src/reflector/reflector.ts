export const REFLECTOR_TYPE_KEY = 'inflection-type';

export type ReflectionType = "Action" | "Module" | "Provider" | "Task" | 'DataPipe';

export interface Reflection {
  type: ReflectionType;
}

export abstract class Reflector<T extends Reflection> {
  target: Function;
  constructor(target: Function) {
    this.target = target;
  }
  abstract reflect(): T ;
  getParams(method: any) {}
  getConstructor() {}

  getProps() {}
}

export class DefaultReflector extends Reflector<Reflection>{
   reflect(): Reflection {
    return {
      type: Reflect.getOwnMetadata(REFLECTOR_TYPE_KEY,this.target),
    };
  }
}
