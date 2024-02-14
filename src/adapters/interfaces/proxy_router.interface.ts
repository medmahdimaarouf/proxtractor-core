import { Type } from "@proxtractor/common";

export interface ProxyRouterNode {
  path: string;
  task: Type<any>;
  //params: Record<string, any>;
  children: Array<ProxyRouterNode>;
}
