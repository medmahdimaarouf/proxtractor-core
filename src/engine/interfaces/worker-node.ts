import { Action, BaseDataPipe, IDataSchemaNode, Scope, TaskContext } from "@proxtractor/common";
import { WorkerNodeStatus } from "./worker-status.interface";
import { TaskPlaybookNode } from "../../builder/interfaces";
export interface IWorkerNode {
  id: string;
  status: WorkerNodeStatus;
}
export abstract class WorkerNode<T extends BaseDataPipe<IDataSchemaNode> | Action> {
  id: string;
  status: WorkerNodeStatus = WorkerNodeStatus.READY;
  constructor(protected playbookNode: TaskPlaybookNode, public parent?: WorkerNode<any>) {}

  get isRoot(): boolean {
    return !this.parent;
  }

  get root(): WorkerNode<any> {
    let root: WorkerNode<any> = this.parent || this;
    while (root.parent != undefined) root = root.parent;
    return root;
  }

  protected getNodeInstance<T extends Action | BaseDataPipe<IDataSchemaNode>>(): T {
    if (this.playbookNode.type == "action") {
      const instance: Action = this.playbookNode.injector.resolve({ scope: Scope.REQUEST });
      for (const [property, bind] of this.playbookNode.bindings) {
        instance[property] = bind.value;
      }
      return instance as T;
    }
    return this.playbookNode.injector.resolve<BaseDataPipe<IDataSchemaNode>>({ scope: Scope.REQUEST }) as T;
  }

  abstract start(context: TaskContext): Promise<TaskContext>;
}

export class ActionWorkerNode extends WorkerNode<Action> {
  async start(context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      await this.getNodeInstance<Action>()
        .start(context)
        .subscribe(
          async (context) => {
            await this.onNext(context);
          },
          async (error) => {
            this.onError(error);
          },
          async (complete) => {
            context = complete;
            resolve(context);
          }
        );
      resolve(context);
    });
  }

  onNext(context: TaskContext) {}

  onError(error: Error) {}
}

export class DataPipeWorkerNode extends WorkerNode<BaseDataPipe<IDataSchemaNode>> {
  async start(context: TaskContext): Promise<TaskContext> {
    const instance = this.getNodeInstance<BaseDataPipe<IDataSchemaNode>>();
    instance.accumulate(context);
    return context;
  }
}
