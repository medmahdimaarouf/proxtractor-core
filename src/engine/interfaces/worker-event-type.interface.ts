export type TaskNodeEventType = "error";
export type TaskWorkereEventType = "init" | "start" | "run" | "stop" | "crashed" | "idle" | "terminate";
export type PrxEventType = TaskNodeEventType | TaskWorkereEventType;
