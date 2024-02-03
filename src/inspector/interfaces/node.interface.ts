import { InjectionToken } from "../../injector";
import { Scope } from "../../interfaces/modules/scope-options.interface";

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
export type DependencyNodeType = "module" | "provider" | "task" | "action" | "pipe" | "injectable";

export interface DependencyNode {
  id: string;
  label: string;
  type: DependencyNodeType;
}

export interface ClassNodeDependency extends DependencyNode {
  parent: string;
  exported: boolean;
  scope: Scope;
  token: InjectionToken;
  type: Exclude<DependencyNodeType, "module">;
}

export interface ModuleDependencyNode extends DependencyNode {
  dynamic: boolean;
  type: "module";
}
