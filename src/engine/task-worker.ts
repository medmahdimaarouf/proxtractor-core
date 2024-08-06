import { Action, ActionMetaData, ActionObservable, BaseDataPipe, DataPipeMetaData, IDataSchemaNode, Scope, TaskContext } from "@proxtractor/common";
import { uid } from "uid";
import { TaskPlaybook, TaskPlaybookNode, TaskTemplate } from "../builder";
import { TaskContextFactory } from "./task-context-factory";
import { ConsoleLogger } from "../services";

export class TaskWorker {
  id: string;
  context: TaskContext | null = null;
  logger: ConsoleLogger = new ConsoleLogger();
  contextFactory: TaskContextFactory = new TaskContextFactory();
  constructor(private template: TaskTemplate) {
    this.id = uid(6);
  }

  async run(resulthandler: (result: any) => void, errorhandler: (error: Error) => void) {
    const taskPlaybook: TaskPlaybook = this.template.playbook;
    this.context = this.initializeContext();
    await this.runScope(taskPlaybook, this.context)
      .then((res) => {
        this.logger.log(`Task ${this.template.metadata.get("title")} has been completed succefully`);
        resulthandler(res);
      })
      .catch((e) => errorhandler(e));
  }

  private initializeContext(): TaskContext {
    return this.contextFactory.createContext();
  }
  private async runScope(scope: Set<TaskPlaybookNode>, context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      if (!scope.size) {
        return resolve(context);
      }
      for await (let node of scope) {
        let next: Promise<TaskContext> = node.type === "action" ? this.runActionNode(node, context) : this.runDataPipeNode(node, context);
        await next
          .then((newContext) => (context = newContext))
          .catch((error) => {
            // default required action execution node scope
            reject(error);
          });
      }
      resolve(context);
    });
  }

  private async runActionNode(node: TaskPlaybookNode, context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      this.logger.log(`Running action '${node.bindings.get("label")?.value || node.metadata.ctr.name}' ...`);
      const observable: ActionObservable<TaskContext> = this.getNodeInstance<Action>(node).start(context);

      await observable.subscribe(
        async (context) => {
          if (node.children.size)
            await this.runScope(node.children, context)
              .then((newContext) => (context = newContext))
              .catch((error) => reject(error));
        },
        async (error) => {
          this.logger.error(`Action '${node.bindings.get("label")?.value || node.metadata.ctr.name}' error `, error);
          // default required action execution node
          if (true) reject(error);
        },
         (complete) => {
          this.logger.log(`Action '${node.bindings.get("label")?.value || node.metadata.ctr.name}' has been completed`);
          resolve(complete);
        }
      );
      resolve(context);
    });
  }

  private async runDataPipeNode(node: TaskPlaybookNode, context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      const instance = this.getNodeInstance<BaseDataPipe<IDataSchemaNode>>(node);
      this.logger.log(`Running DataPipe '${node.bindings.get("label")?.value || node.metadata.ctr.name}' ...`);
      try {
        await instance.accumulate({ value: new Array() });
        this.logger.log(`DataPipe '${node.bindings.get("label")?.value || node.metadata.ctr.name}' has been completed`);
        if (node.children.size)
          await this.runScope(node.children, context)
            .then((context) => resolve(context))
            .catch((error) => reject(error));
        resolve(context);
      } catch (error) {
        this.logger.error(`DataPipe '${node.bindings.get("label")?.value || node.metadata.ctr.name}' error `, error);
        // default required action execution node
        if (true) reject(error);
      }
    });
  }

  private getNodeInstance<T extends Action | BaseDataPipe<IDataSchemaNode>>(playbookNode: TaskPlaybookNode): T {
    if (playbookNode.type == "action") {
      const instance: Action = playbookNode.injector.resolve({ scope: Scope.REQUEST });
      for (const [name, bind] of playbookNode.bindings) {
        instance[bind.property.toString()] = bind.value;
      }
      return instance as T;
    }
    return playbookNode.injector.resolve<BaseDataPipe<IDataSchemaNode>>({ scope: Scope.REQUEST }) as T;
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
