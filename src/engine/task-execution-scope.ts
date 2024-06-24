import { TaskExecutionNode } from "./task-execution-node";

export enum TaskExecutionStatus {
    READY,
    STARTED,
    RUNNING,
    COMPLETED,
    CRASHED,
  }

  
export class TaskExecutionScope<T> extends TaskExecutionNode<T> {
    scope: Array<TaskExecutionNode<unknown>>;
    status: TaskExecutionStatus = TaskExecutionStatus.READY;
  }