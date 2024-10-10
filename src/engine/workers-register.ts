import { Module } from "../injector";
import { TaskWorker } from "./task-worker";
import { TaskTemplate } from "../builder";
import { Type } from "@proxtractor/common";
export type WorkerRegisterEvent = "registred" | "terminated" | "stoped";
export class WorkersRegister {
    private static readonly workers: Map<Type<any>, TaskWorker> = new Map();

    registerWorker(module: Module, task: Type<any>, template?: TaskTemplate): TaskWorker {
        const taskTemplate: TaskTemplate = template || module.getTaskTemplate(task);
        const taskWorker: TaskWorker = new TaskWorker(module, taskTemplate);
        WorkersRegister.workers.set(task, taskWorker);
        return taskWorker;
    }

    getTaskWorkers(task: Type<any>): Array<TaskWorker> {
        return Array.from(WorkersRegister.workers.entries()).filter((e) => e[0] === task).map(e => e[1]);
    }
}