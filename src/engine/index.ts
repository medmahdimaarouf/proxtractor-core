import { Task } from "./../interfaces/task.interface";
import { Action } from "@proxtractor/common";
import { Injector } from "src/injector";
import { PrxContainer } from "src/injector/container";
import { Type } from "src/injector/facade/type";
import { Module } from "src/injector/module";
export enum TaskExecutionStatus {
  READY,
  STARTED,
  RUNNING,
  COMPLETED,
  CRASHED,
}
export class TaskExecuter {
  constructor(module: Module) {}
}

export class TaskExecutionNode {}

export class TaskActionExecutionNode extends TaskExecutionNode {
  action: Action;
}

export class TaskDataPipeExecutionNode extends TaskExecutionNode {
  dataPipe: any;
}

export class TaskExecutionTree extends TaskExecutionNode {
  nodes: Array<TaskExecutionNode>;
  status: TaskExecutionStatus = TaskExecutionStatus.READY;
}

export class TaskWorker {
  constructor() {}

  run(): TaskWorker {
    return this;
  }
}

export class Engine {
  constructor(container: PrxContainer) {}

  runTask(task: Type<any>): TaskWorker {
    return new TaskWorker().run();
  }
}
