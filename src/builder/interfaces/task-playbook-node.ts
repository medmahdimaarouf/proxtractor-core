import { ReflectiveMetaDataType } from "@proxtractor/common/dist/interfaces/reflective-metadata-type";
import { ReflectiveInjector } from "../../injector/injector";
import { ReflectiveMetaData } from "@proxtractor/common";

export interface TaskPlaybookNodeArg<T> {
  name: string;
  required: boolean;
  value: T;
  property: string | symbol;
}

export interface TaskPlaybookNode {
  id?: string;
  metadata:ReflectiveMetaData,
  bindings: Map<string, TaskPlaybookNodeArg<any>>;
  children: Set<TaskPlaybookNode>;
  injector: ReflectiveInjector;
  type:Exclude<ReflectiveMetaDataType, "class" | "injectable" | "module" | "factory" | "task" | "inject">
}
