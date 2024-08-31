import { Scope, TaskMetaData, Type } from "@proxtractor/common";
import { TaskBuilder, TaskTemplate } from "../builder";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { ConsoleLogger } from "../services";
import { TaskWorker } from "./task-worker";

export class Engine {
  logger: ConsoleLogger = new ConsoleLogger();
  static workers: Set<TaskWorker> = new Set();

  constructor(private module: Module) {}

  runTask(metatype: Type<any>, options?: { loglevel?: "verbose" | "info" }) {
    let taskContainer: ClassDependencyContainer = this.module.getTask(metatype)!;
    if (!taskContainer) throw new Error(`Could not find task ${metatype.name} in module ${this.module.name}`);
    const taskHostModule: Module = taskContainer.host as Module;
    const builder = new TaskBuilder(taskHostModule);
    const metadata: TaskMetaData = taskContainer.getMetadata<TaskMetaData>();
    this.logger.log(`Building task ${metatype.name} ...`);
    return new Promise(async (resolve, reject) => {
      const template: TaskTemplate | undefined = builder.build(
        metadata,
        (template) => {
          this.logger.log(`Task ${metatype.name} build succeed`);
          return template;
        },
        (error) => {
          this.logger.error(`Task build error ${metadata.template} \n ${error.message}`);
          return false;
        }
      );

      if (template) {
        const wroker: TaskWorker = new TaskWorker(taskHostModule, template);
        Engine.workers.add(wroker);
        this.logger.log(`Running task ${template.metadata.get("title")}.`);
        const instance = taskContainer.injector.resolve({ scope: Scope.REQUEST });
        // apply task lifecycles.
        await wroker
          .start()
          .then((context) => {
            this.logger.log(`Task ${template.metadata.get("title")} has been completed .`);
            resolve(context);
          })
          .catch((e) => reject(e));
      } else reject(new Error(`Task ${metatype.name} build failed .`));
    });
  }
}
