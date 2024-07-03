import { InjectionToken, Type } from "@proxtractor/common";
import { Module } from "./module";

export class InstanceWrapper<T = any> {
  dependencies: Array<any>;
  instances: Map<InjectionToken, any> = new Map();
  constructor(public module: Module, public metaType: Type<T>) {}
}
