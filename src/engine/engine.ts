import { DataSetAdapter, Scope, TaskMetaData, Type } from "@proxtractor/common";
import { TaskBuilder } from "../builder";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { EngineTask } from "./interfaces/engine-task.interface";
import { TaskWorker } from "./task-worker";
import { ConsoleLogger } from "../services";

export class Engine {
  logger: ConsoleLogger = new ConsoleLogger();
  static workers: Set<TaskWorker> = new Set();

  constructor(private module: Module) {}

  makeTakWorker(metatype: Type<any>): TaskWorker {
    let taskContainer: ClassDependencyContainer = this.module.getTask(metatype)!;
    if (!taskContainer) throw new Error(`Could not find task ${metatype.name} in module ${this.module.name}`);
    const taskModule: Module = taskContainer.host! as Module;
    const builder = new TaskBuilder(taskModule);
    const { instance: taskInstance, metadata: metadata } = this.initializeTask(taskContainer);
    this.logger.log(`Building task ${metatype.name} ...`);
    const worker: TaskWorker | undefined = builder.build(
      metadata,
      (template) => {
        this.logger.log(`Task ${metatype.name} build succeed`);
        const worker: TaskWorker = new TaskWorker(template);
        return worker;
      },
      (error) => {
        this.logger.error(`task ${metadata.template}
        Error : ${error.message}`);
      }
    );
    if (!worker) throw new Error(`Failed to build task ${metatype.name}`);
    return worker;
  }

  initializeTask(taskContainer: ClassDependencyContainer): EngineTask {
    const instance = taskContainer.injector.resolve({ scope: Scope.REQUEST });
    // impelment task lifecyles
    return { metadata: taskContainer.metadata as TaskMetaData, instance: instance, dataset: taskContainer.metatype.name.toLocaleLowerCase() };
  }
}
