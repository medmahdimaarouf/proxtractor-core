import { Type } from "src/interfaces/type.interface";

export class InstanceWrapper<T = any> {
  constructor(public metaType: Type<T>) {}
}
