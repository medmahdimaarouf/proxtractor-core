import { Type } from "@proxtractor/common";

export interface RouterTree {
  path: string;
  task: Type<any>;
  children: Array<RouterTree>;
}
