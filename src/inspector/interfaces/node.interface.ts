import { InjectionToken } from "src/injector";
import { Scope } from "src/interfaces/modules/scope-options.interface";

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
