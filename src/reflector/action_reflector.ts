import { Type } from "core/di/utils";

export const ACTION_REFLECTOR_SELECTOR_KEY = 'action-selector';
export const ACTION_REFLECTOR_OPTIONS_KEY = 'action-options-array';

import {
  Reflection,
  Reflector,
} from "../../core";

export interface ActionOptionReflection{
  property:any,
  name: string;
  required?: boolean;
  default?: any;
}

export interface ActionReflection extends Reflection {
  selector: string;
  options: Map<string, ActionOptionReflection>;
  lifecycles:Array<Function>
}
export class ActionReflector extends Reflector<ActionReflection> {
  constructor(target: Function) {
    super(target);
  }
  reflect(): ActionReflection {

    return {
      type: "Action",
      selector: Reflect.getOwnMetadata(
        ACTION_REFLECTOR_SELECTOR_KEY,
        this.target
      ),
      options: Reflect.getOwnMetadata(ACTION_REFLECTOR_OPTIONS_KEY, this.target),
      lifecycles:new Array()
    };
  }
}
