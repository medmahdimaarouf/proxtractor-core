import { Type } from "@proxtractor/common";

export class InstanceWrapper<T = any> {
  constructor(public metaType: Type<T>) {}
}
