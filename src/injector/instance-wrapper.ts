import { InjectionToken, Type } from "@proxtractor/common";

export class InstanceWrapper<T = any> {
  dependencies:Array<any>;
  instances:Map<InjectionToken,any> = new Map()
  constructor(public metaType: Type<T>) {}
}

