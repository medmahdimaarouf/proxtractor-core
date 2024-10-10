import { TaskContext } from "@proxtractor/common";
import { ConsoleLogger } from "../../services";

export interface WorkerNode<T = any> {
    logger: ConsoleLogger;
    instance: T;
    workingIndex: number;
    get id(): string;
    get label();
    get playbookNodeId();

    init();
    destroy();
    run(context: TaskContext): Promise<TaskContext>;
    //listen(event: string, handler: (event:TaskWorkerEvent) => void);
}