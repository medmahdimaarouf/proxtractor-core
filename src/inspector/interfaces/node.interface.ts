import { InjectionToken } from "../../injector";
import { Type } from "../../injector/facade/type";

/*
export type ModuleNode = {
  metadata: {
    type: "module";
    dynamic: boolean;
  };
};

export type ClassNode = {
  parent: string;
  metadata: {
    type: "provider" | "task" | "action" | "pipe" | "injectable";
    // sourceModuleName: string;
    exported: boolean;
    scope: Scope;
    token: InjectionToken;
  };
};

export type Node = {
  id: string;
  label: string;
} & (ClassNode | ModuleNode);
*/
export type DependencyNodeType = "provider" | "task" | "action" | "pipe" | "injectable";

export interface DependencyNode {
  id: string;
  name: string;
  module: string;
  type: DependencyNodeType;
  metattype: Type<any>;
  token: InjectionToken;
  exported: boolean;
  metadata: any;
}
