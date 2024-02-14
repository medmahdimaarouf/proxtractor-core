import { DynamicModule, Type } from "@proxtractor/common";

export type ModuleDefinition =
  | Type<any>
  | DynamicModule
  | Promise<DynamicModule>;