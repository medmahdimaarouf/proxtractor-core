import { InjectionToken, Module } from "../injector";
import { TaskWorker } from "./task-worker";
import { TaskTemplate } from "../builder";
import { Type } from "@proxtractor/common";
export type WorkerRegisterEvent = "registred" | "terminated" | "stoped";
export class WorkersRegister {
    private static readonly workers: Map<InjectionToken, TaskWorker> = new Map();

    registerWorker(module: Module, token: InjectionToken, template?: TaskTemplate): TaskWorker {
        const taskTemplate: TaskTemplate = template || module.getTaskTemplate(token);
        const taskWorker: TaskWorker = new TaskWorker(module, taskTemplate);
        WorkersRegister.workers.set(token, taskWorker);
        return taskWorker;
    }

    getTaskWorkers(token: InjectionToken): Array<TaskWorker> {
        return Array.from(WorkersRegister.workers.entries()).filter((e) => e[0] === token).map(e => e[1]);
    }
}