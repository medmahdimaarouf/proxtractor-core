import { LoggerService } from "../../services";

export interface WorkerTimeOutOptions {
    amout: number;
    action: 'stop' | 'terminate' | 'idle' | 'restart';
}

export interface WorkerOptions {
    logger: LoggerService,
    timeout: WorkerTimeOutOptions | null,
}