import { uid } from "uid";
import { Module } from "./module";
import { InjectionToken } from "./injection_token";
import { Provider } from "./provider";
import { ModuleRef } from "./module_ref";
import { Type } from "@proxtractor/common";

export class ModuleContainer  {
  token:InjectionToken;
  private _providers: Map<InjectionToken, Provider> = new Map();
  private _actions: Map<InjectionToken, any> = new Map();
  private _pipes: Map<InjectionToken, any> = new Map();
  private _tasks: Map<InjectionToken, any> = new Map();
  private imports:Map<InjectionToken,ModuleContainer> = new Map();

  constructor(private metaType:Type<any>){

  }
  

}
