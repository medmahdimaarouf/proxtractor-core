import { TaskWorker } from "../task-worker";
import { TaskWorkerNode } from "../task-worker-node";

export type TaskNodeEventType = "error";
export type TaskWorkereEventType = "init" | "start" | "run" | "stop" | "crashed" | "idle" | "terminate";
export type PrxEventType = TaskNodeEventType | TaskWorkereEventType;

export interface PrxWorkerEvent<T extends (TaskWorker | TaskWorkerNode), D = any> {
    type: PrxEventType;
    target: T;
    data: D;
}
export interface TaskWorkerNodeEvent extends PrxWorkerEvent<TaskWorkerNode> {
    type: TaskNodeEventType;
};

export interface TaskWorkerEvent extends PrxWorkerEvent<TaskWorker> {
    type: TaskWorkereEventType;
};