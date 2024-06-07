import { Action, ActionMetaData } from "@proxtractor/common";
import { Type } from "src/injector/facade/type";

export interface ActionComponent extends ActionMetaData{
    ctr:Type<Action>;
}