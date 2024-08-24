import { DataSetAdapter, Scope, TaskMetaData, Type } from "@proxtractor/common";
import { TaskBuilder } from "../builder";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { EngineTask } from "./interfaces/engine-task.interface";
import { TaskWorker } from "./task-worker";
import { ConsoleLogger } from "../services";

export class Engine {
  builder: TaskBuilder;
  logger: ConsoleLogger = new ConsoleLogger();
  static workers: Set<TaskWorker> = new Set();

  constructor(private module: Module) {
    this.builder = new TaskBuilder(module);
  }

  makeTakWorker(metatype: Type<any>): TaskWorker {
    const { instance: taskInstance, metadata: metadata } = this.initializeTask(metatype);
    this.logger.log(`Building task ${metatype.name} ...`);
    const worker: TaskWorker | undefined = this.builder.build(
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

  initializeTask(metatype: Type<any>): EngineTask {
    const taskContainer: ClassDependencyContainer | undefined = this.module.getTask(metatype);
    if (!taskContainer) throw new Error(`Could not find task ${metatype.name} in module ${this.module.name}`);
    else {
      const instance = taskContainer.injector.resolve({ scope: Scope.REQUEST });
      // impelment task lifecyles
      return { metadata: taskContainer.metadata as TaskMetaData, instance: instance, dataset: metatype.name.toLocaleLowerCase() };
    }
  }
}
