import { Action, ActionObservable, DataPipe, IDataModel, Scope, TaskContext } from "@proxtractor/common";
import { uid } from "uid";
import { TaskPlaybook, TaskPlaybookNode, TaskTemplate } from "../builder";
import { ConsoleLogger } from "../services";
import { TaskContextFactory } from "./task-context-factory";
import { TaskPlaybookWorker, WorkerDataPipeNode } from "./worker-node";

export class TaskWorker {
  id: string;
  context: TaskContext | null = null;
  logger: ConsoleLogger = new ConsoleLogger();
  contextFactory: TaskContextFactory = new TaskContextFactory();
  private taskPlaybookWorker: TaskPlaybookWorker;
  constructor(private template: TaskTemplate) {
    this.id = uid(6);
  }

  async run(resulthandler: (result: any) => void, errorhandler: (error: Error) => void) {
    const taskPlaybook: TaskPlaybook = this.template.playbook;

    this.context = this.initializeContext();
    await this.taskPlaybookWorker
      .run(this.context)
      .then(() => {
        this.logger.log(`Task ${this.template.metadata.get("title")} has been completed succefully`);
      })
      .catch((e) => errorhandler(e));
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
