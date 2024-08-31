import { TaskContext } from "@proxtractor/common";
import { Module } from "src/injector/module";
import { uid } from "uid";
import { TaskTemplate } from "../builder";
import { ConsoleLogger } from "../services";
import { TaskContextFactory } from "./task-context-factory";
import { TaskPlaybookWorker } from "./worker-node";
import { ClassDependencyContainer } from "src/injector/instance-wrapper";

export class TaskWorker {
  id: string;
  context: TaskContext | null = null;
  logger: ConsoleLogger = new ConsoleLogger();
  contextFactory: TaskContextFactory = new TaskContextFactory();
  constructor(private hostModule: Module, private template: TaskTemplate) {
    this.id = uid(6);
  }

  async start(): Promise<TaskContext> {
    this.context = this.initializeContext();
    const taskDataPipeContainer: ClassDependencyContainer | undefined = this.hostModule.get("task-data-pipe") as ClassDependencyContainer;
    if (!taskDataPipeContainer) throw new Error(`Task data pipe not found in your module , please import CommonModule from @proxtractor/common in your task module`);
    else {
      const taskPlaybookWorker: TaskPlaybookWorker = new TaskPlaybookWorker(taskDataPipeContainer, this.template);
      return taskPlaybookWorker.run(this.context);
    }
  }

  private initializeContext(): TaskContext {
    return this.contextFactory.createContext();
  }
}
/*
if (node instanceof TaskExecutionScope) {
        if (node.node instanceof Action) {
          node.node.start(context).subscribe(
            (context: ActionContext) => {
              for (let scopeNode of (node as TaskExecutionScope<unknown>).scope) {
                this.execute(scopeNode, context);
              }
            },
            (error) => {}
          );
        }else {
          (node as TaskNode).node.accumulate()
        }
      }
  */
