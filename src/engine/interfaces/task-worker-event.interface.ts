import { TaskWorker } from "../task-worker";
import { TaskWorkerNode } from "../task-worker-node";
import { PrxEventType, TaskNodeEventType, TaskWorkereEventType } from "./worker-event-type.interface";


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