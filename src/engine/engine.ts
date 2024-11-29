import { Scope, TaskContext, TaskMetaData, Type } from "@proxtractor/common";
import { TaskBuilder, TaskTemplate } from "../builder";
import { InjectionToken } from "../injector";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { ConsoleLogger } from "../services";
import { BuildTaskOptions, WorkerOptions } from "./interfaces";
import { TaskWorker } from "./task-worker";
import { WorkerFactory } from "./worker-factory";
import { Observable } from "rxjs";

export class Engine {
  logger: ConsoleLogger = new ConsoleLogger();

  constructor(private module: Module) {
  }

  runTask(token: InjectionToken, options?: WorkerOptions): Observable<TaskContext> {
    let taskContainer: ClassDependencyContainer = this.module.getTask(token)!;
    if (!taskContainer) throw new Error(`Could not find task ${(token as Type<any>).name} in module ${this.module.name}`);
    return WorkerFactory.bind(taskContainer.host as Module).createTaskWorker(token).start();
  }

  createWorker(token: InjectionToken, options?: WorkerOptions): TaskWorker {
    let taskContainer: ClassDependencyContainer = this.module.getTask(token)!;
    if (!taskContainer) throw new Error(`Could not find task ${(token as Type<any>).name} in module ${this.module.name}`);
    return WorkerFactory.bind(taskContainer.host as Module).createTaskWorker(token, options)
  }

  runWorker(id: string, options?: WorkerOptions): Observable<TaskContext> {
    return WorkerFactory.getWorker(id)!.start();
  }

  getWorkers(token?: InjectionToken): Map<string, TaskWorker> {
    return token ? WorkerFactory.getTaskWorkers(token) : WorkerFactory.getWorkers();
  }
}
