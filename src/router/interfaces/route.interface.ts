import { Type } from "@proxtractor/common";

export interface Route {
  path: string;
  task: Type<any>;
  children?: Array<Route>;
}

export declare type Routes = Array<Route>;
