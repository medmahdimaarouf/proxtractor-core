import { Action, ActionContext } from "@proxtractor/common";
import { TaskExecutionNode } from "./task-execution-node";
import { TaskExecutionScope } from "./task-execution-scope";

export class TaskWorker {
    constructor() {}
  
    run(): TaskWorker {
      return this;
    }
  
    execute(node: TaskExecutionNode<unknown>, context: ActionContext) {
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
          (node as TaskExecutionNode<any>).node.accumulate()
        }
      }
    }
  }
  