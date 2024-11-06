import { TaskTemplate } from "../builder";
import { InjectionToken, Module } from "../injector";
import { TaskWorker } from "./task-worker";

export type WorkerRegisterEvent = "registred" | "terminated" | "stoped";

export class WorkersRegister {
    private static readonly workers: Map<InjectionToken, Array<TaskWorker>> = new Map();

    registerWorker(module: Module, token: InjectionToken, template?: TaskTemplate): TaskWorker {
        const taskTemplate: TaskTemplate = template || module.getTaskTemplate(token);
        const taskWorker: TaskWorker = new TaskWorker(module, taskTemplate);
        let taskWorkers:Array<TaskWorker> | undefined = WorkersRegister.workers.get(token);
        if(!taskWorkers) {
            taskWorkers = [];
            WorkersRegister.workers.set(token, taskWorkers);
        }
        taskWorkers.push(taskWorker);
        return taskWorker;
    }

    getTaskWorkers(token: InjectionToken): Array<TaskWorker> {
        return  WorkersRegister.workers.get(token) || [];
    }
}