import { Action, ActionObservable, DataPipe, DataPipeAction, DataSet, DataSetAdapter, IDataModel, Inject, KeyValueDataModel, ListDataModel, Option, Scope, TaskContext } from "@proxtractor/common";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { uid } from "uid";
import { TaskPlaybookNode, TaskTemplate } from "../builder";
import { ConsoleLogger } from "../services";
import { Subject } from "rxjs";
import { WorkerNode } from "./interfaces/worker-node.interface";
import { TaskWorkerEvent } from "./interfaces/task-worker-event.interface";
import { TaskWorkereEventType } from "./interfaces/worker-event-type.interface";

export abstract class AbstractWorkerNode<T = any> extends Set<TaskPlaybookNode> implements WorkerNode<T> {
  logger: ConsoleLogger = new ConsoleLogger();
  instance: T;
  workingIndex: number = 0;
  private _id: string;

  public get id(): string {
    return this._id;
  }

  get label(): string {
    return new String(this.playbookNode.bindings.get("label")?.value || this.playbookNode.dependency.metadata.ctr.name).toString();
  }
  get playbookNodeId(): string {
    return this.playbookNode.id;
  }

  constructor(protected playbookNode: TaskPlaybookNode, protected parent?: AbstractWorkerNode) {
    super();
    this._id = uid();
    playbookNode.children.forEach((child) => this.add(child));
  }
  abstract run(context: TaskContext): Promise<TaskContext>;

  async runScope(context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      let stop = false;
      for await (let playBookNode of this) {
        if (stop) break;
        let workerNode: AbstractWorkerNode;
        switch (playBookNode.type) {
          case "action":
            workerNode = new WorkerActionNode(playBookNode, this);
            break;
          case "datapipe":
            workerNode = new WorkerDataPipeNode(playBookNode, this);
            break;
        }
        let clonedContext;
        try {
          clonedContext = context.clone(context);
        } catch (err) {
          console.error(`Enable to clone '${context.constructor.name}' `, err)
        }
        await workerNode.run(clonedContext).catch((error) => {
          stop = true;
          reject(error);
        });
      }
      resolve(context);
    });
  }

  createInstance(): void {
    this.instance = this.playbookNode.dependency.injector.resolve({ scope: Scope.REQUEST });
    for (const nodeArg of this.playbookNode.bindings.values()) {
      this.instance[nodeArg.property] = nodeArg.value;
    }
  }

  init() {
    if (!this.instance) this.createInstance();
    if ("onInit" in (this.instance as any) && typeof this.instance["onInit"] === "function") (this.instance as any).onInit();
  }

  destroy() {
    if ("onDestroy" in (this.instance as any) && typeof this.instance["onDestroy"] === "function") (this.instance as any).onDestroy();
  }

  public firstParentDataPipe(playbookId?: string): WorkerDataPipeNode | undefined {
    let parent: AbstractWorkerNode | undefined = this.parent;
    while (parent) {
      if (parent instanceof WorkerDataPipeNode) {
        if (playbookId && parent.playbookNodeId === playbookId) return parent;
        if (!playbookId) return parent;
      }
      parent = parent.parent;
    }
    return undefined;
  }
 
}
export class WorkerActionNode extends AbstractWorkerNode<Action | DataPipeAction<IDataModel>> {
  run(context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      this.logger.log(`Running action '${this.label}' ...`);
      this.init();
      const observable: ActionObservable<TaskContext> = this.instance.start(context);
      let rejectError: Error | undefined = undefined;
      await observable.subscribe(
        async (newContext) => {
          if (!rejectError)
            await this.runScope(newContext).catch((err) => {
              rejectError = err;
            })
        },
        async (error) => {
          this.logger.error(`X Action '${this.label}' error `, error);
          // default required action execution node
          if (true) {
            rejectError = error;
          }
        }
      ).catch(error => {
        this.logger.error(`X Action '${this.label}' error `, error);
        rejectError = error;
      });
      if (!rejectError) {
        if (this.instance instanceof DataPipeAction && this.playbookNode.pipe) {
          const dataPipeWorkerNode: WorkerDataPipeNode | undefined = this.firstParentDataPipe(this.playbookNode.pipe.id);
          if (dataPipeWorkerNode) dataPipeWorkerNode.instance.accumulate(this.instance.getData(), this.playbookNode.pipe.accessor);
        }
        this.destroy();
      }
      this.logger.log(`✔ Action '${this.label}' has been completed ${rejectError ? "with error" + rejectError : ""}`);
      !rejectError ? resolve(context) : reject(rejectError);
    });
  }
}

export class WorkerDataPipeNode extends AbstractWorkerNode<DataPipe<IDataModel>> {
  async run(context: TaskContext): Promise<TaskContext> {
    this.init();
    this.logger.log(`Running datapipe '${this.label}' ...`);
    let rejectError: Error | undefined = undefined;
    await this.runScope(context).catch((error) => {
      rejectError = error;
    });
    if (!rejectError) {
      try {
        const dataPipeWorkerNode: WorkerDataPipeNode | undefined = this.firstParentDataPipe(this.playbookNode.pipe?.id);
        if (dataPipeWorkerNode) {
          dataPipeWorkerNode.instance.accumulate(this.instance.data, this.playbookNode.pipe?.accessor);
        }
        this.logger.log(`✔ DataPipe '${this.label}' has been completed`);
        return Promise.resolve(context);
      } catch (error) {
        console.error(error);
        return Promise.reject(rejectError);
      }
    }

    this.logger.error(`X DataPipe '${this.label}' error `, rejectError);
    return Promise.reject(rejectError);
  }
}

export class TaskPlaybookWorker extends WorkerDataPipeNode {
  constructor(container: ClassDependencyContainer, template: TaskTemplate) {
    super({
      id: uid(),
      dependency: container,
      bindings: new Map([["datasetName", { property: 'datasetName', value: template.dataset }]]),
      children: template.playbook,
      type: "datapipe",
    });
  }
}
