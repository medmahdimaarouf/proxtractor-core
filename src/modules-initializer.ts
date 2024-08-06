import { PrxContainer } from "./injector/container";
import { Module } from "./injector/module";

export class ModulesInitializer {
  constructor(private container: PrxContainer) {}
  public initialize(): Module {
    return null as any;
  }
}
