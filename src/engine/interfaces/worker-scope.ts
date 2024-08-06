import { TaskContext } from "@proxtractor/common";
import { ActionWorkerNode, DataPipeWorkerNode, WorkerNode } from "./worker-node";
import { TaskPlaybookNode } from "../../builder";

export class WorkerScope extends WorkerNode<any>{
  start(context: TaskContext): Promise<TaskContext> {
    throw new Error("Method not implemented.");
  }

}
export class WorkerActionScope extends ActionWorkerNode {
  constructor(protected playbookNode: TaskPlaybookNode,private scope:Set<WorkerNode<any>>,public parent?: WorkerNode<any>) {
    super(playbookNode,parent)
  }
  async start(context: TaskContext): Promise<any> {
    return super.start(context).then(async (context) => {
      for await (let node of this.scope) {
        node
          .start(context)
          .then((newContext) => {
            context = newContext;
          })
          .catch((error) => {});
      }
    });
  }
}

export class WorkerDataPipeScope extends DataPipeWorkerNode {
  constructor(protected playbookNode: TaskPlaybookNode,private scope:Set<WorkerNode<any>>,public parent?: WorkerNode<any>) {
    super(playbookNode,parent)
  }
  async start(context: TaskContext): Promise<any> {
    return super.start(context).then(async (context) => {
      for await (let node of this.scope) {
        node
          .start(context)
          .then((newContext) => {
            context = newContext;
            // acumulate data here
          })
          .catch((error) => {});
      }
    });
  }
}
