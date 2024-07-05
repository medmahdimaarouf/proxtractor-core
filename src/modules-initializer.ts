import { PrxContainer } from "./injector/container";
import { Module } from "./injector/module";

export class ModulesInitializer {
  constructor(private container: PrxContainer) {}
  public init(module: Module): Module {
    return null as any;
  }
}
