import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { InjectionToken } from "../injector";
import { Module } from "../injector/module";
import { WorkerOptions } from "./interfaces";
import { TaskWorker } from "./task-worker";
import { TaskTemplate } from "../builder";

export type WorkerRegisterEvent = "registred" | "terminated" | "stoped";

export class WorkerFactory {
  private static readonly workers: Map<InjectionToken, Array<TaskWorker>> = new Map();

  private constructor(private readonly module: Module) { }

  public static bind(module: Module): WorkerFactory {
    return new WorkerFactory(module);
  }

  static getWorkers(): Map<string, TaskWorker> {
    const workers: Map<string, TaskWorker> = new Map();
    for (let taskWorkers of WorkerFactory.workers.values()) taskWorkers.forEach(w => workers.set(w.id, w))
    return workers;
  }
  static getWorker(id: string): TaskWorker | undefined {
    return this.getWorkers().get(id);
  }

  static getTaskWorkers(token: InjectionToken): Map<string, TaskWorker> {
    const workers: Map<string, TaskWorker> = new Map();
    (WorkerFactory.workers.get(token) || []).forEach(worker => workers.set(worker.id, worker));
    return workers;
  }

  createTaskWorker(token: InjectionToken, options?: WorkerOptions): TaskWorker {
    const taskContainer: ClassDependencyContainer = this.module.getTask(token)!;
    const template: TaskTemplate = this.module.getTaskTemplate(token);
    const worker: TaskWorker = new TaskWorker(taskContainer, template, options);
    let workers: Array<TaskWorker> | undefined = WorkerFactory.workers.get(token);
    if (!workers) {
      workers = [];
      WorkerFactory.workers.set(token, workers);
    }
    workers.push(worker);
    return worker;
  }
}