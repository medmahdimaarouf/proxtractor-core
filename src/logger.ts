import { Subscriber } from "rxjs";

export interface TaskLog {
    log: string;
    debug?: string,
    error?: any
}

export declare type TaskLogger = Subscriber<TaskLog>