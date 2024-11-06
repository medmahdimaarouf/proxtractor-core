import { WorkerStatus } from "../../engine/interfaces";

export interface Worker {
    id: string;
    status: WorkerStatus;
    createdAt: number
}