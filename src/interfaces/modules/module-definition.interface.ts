import { Type } from "../type.interface";
import { DynamicModule } from "./dynamic-module.interface";

export type ModuleDefinition =
  | Type<any>
  | DynamicModule
  | Promise<DynamicModule>;