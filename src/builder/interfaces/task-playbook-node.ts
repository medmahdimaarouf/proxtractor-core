import { TaskContext, Type } from "@proxtractor/common";
import { ReflectiveMetaDataType } from "@proxtractor/common/dist/interfaces/reflective-metadata-type";
import { ClassDependencyContainer } from "../../injector/instance-wrapper";

export interface TaskPlaybookNodeArg<T> {
  value: T;
  property: string | symbol;
}

export interface TaskPlaybookNode {
  id: string;
  parent?: TaskPlaybookNode;
  pipe?: {
    id?: string;
    accessor?: string;
  };
  errorLog?: string;
  successLog?: string;
  dependency: ClassDependencyContainer;
  bindings:  Map<string, TaskPlaybookNodeArg<any>>;
  children: Set<TaskPlaybookNode>;
  type: Exclude<ReflectiveMetaDataType, "class" | "injectable" | "module" | "factory" | "task" | "inject">;
}

export type TaskPlaybookActioNode = TaskPlaybookNode & {
  type: "action";
  context: Type<TaskContext>;
};
