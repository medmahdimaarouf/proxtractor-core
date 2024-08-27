import { Action, ActionObservable, DataPipe, DataPipeAction, DataSet, DataSetAdapter, IDataModel, Inject, KeyValueDataModel, ListDataModel, Option, Scope, TaskContext } from "@proxtractor/common";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { uid } from "uid";
import { TaskPlaybookNode } from "../builder";
import { ConsoleLogger } from "../services";

export abstract class WorkerNode<T = any> extends Set<TaskPlaybookNode> {
  logger: ConsoleLogger = new ConsoleLogger();
  instance: T;
  workingIndex: number = 0;

  get label(): string {
    return new String(this.playbookNode.bindings.get("label") || this.playbookNode.dependency.metadata.ctr.name).toString();
  }
  get playbookNodeId(): string {
    return this.playbookNode.id;
  }

  constructor(protected playbookNode: TaskPlaybookNode, protected parent?: WorkerNode) {
    super();
    playbookNode.children.forEach((child) => this.add(child));
  }
  abstract run(context: TaskContext): Promise<TaskContext>;

  async runScope(context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      for await (let playBookNode of this) {
        let workerNode: WorkerNode;
        switch (playBookNode.type) {
          case "action":
            workerNode = new WorkerActionNode(playBookNode, this);
            break;
          case "datapipe":
            workerNode = new WorkerDataPipeNode(playBookNode, this);
            break;
        }
        await workerNode.run(context).catch(reject);
      }
      resolve(context);
    });
  }

  createInstance(): void {
    this.instance = this.playbookNode.dependency.injector.resolve({ scope: Scope.REQUEST });
    for (const [property, value] of this.playbookNode.bindings) {
      this.instance[property.toString()] = value;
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
    let parent: WorkerNode | undefined = this.parent;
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

export class WorkerActionNode extends WorkerNode<Action | DataPipeAction<IDataModel>> {
  run(context: TaskContext): Promise<TaskContext> {
    return new Promise(async (resolve, reject) => {
      this.logger.log(`Running action '${this.label}' ...`);
      this.init();
      const observable: ActionObservable<TaskContext> = this.instance.start(context);

      await observable.subscribe(
        async (context) => {
          await this.runScope(context).catch((error) => reject(error));
        },
        async (error) => {
          this.logger.error(`X Action '${this.label}' error `, error);
          // default required action execution node
          if (true) reject(error);
        },
        () => {
          this.logger.log(`✔ Action '${this.label}' has been completed`);
        }
      );
      if (this.instance instanceof DataPipeAction && this.playbookNode.pipe) {
        this.instance.getData();
        const dataPipeWorkerNode: WorkerDataPipeNode | undefined = this.firstParentDataPipe(this.playbookNode.pipe.id);
        if (dataPipeWorkerNode) dataPipeWorkerNode.instance.accumulate(this.instance.getData(), this.playbookNode.pipe.accessor);
      }
      this.destroy();
      resolve(context);
    });
  }
}

export class WorkerDataPipeNode extends WorkerNode<DataPipe<IDataModel>> {
  async run(context: TaskContext): Promise<TaskContext> {
    this.logger.log(`Running datapipe '${this.label}' ...`);
    this.init();

    /**@todo complete datapipe traitment here */
    this.instance.getData();
    const dataPipeWorkerNode: WorkerDataPipeNode | undefined = this.firstParentDataPipe(this.playbookNode.pipe?.id);
    if (dataPipeWorkerNode) await dataPipeWorkerNode.instance.accumulate(this.instance.data, this.playbookNode.pipe?.accessor);

    await this.runScope(context).catch((error) => {
      this.logger.error(`X Action '${this.label}' error `, error);
    });
    this.logger.log(`✔ DataPipe '${this.label}' has been completed`);
    return context;
  }
}

export class TaskPlaybookWorker extends WorkerDataPipeNode {
  constructor(container: ClassDependencyContainer, scope: Set<TaskPlaybookNode>, datasetName: string) {
    super({
      id: uid(),
      dependency: container,
      bindings: new Map([["datasetName", datasetName]]),
      children: scope,
      type: "datapipe",
    });
  }
}

export class TaskDataPipe extends DataPipe<IDataModel> {
  @Option({ name: "data-set", required: true })
  datasetName: string;
  constructor(@Inject(DataSetAdapter, { optional: true }) private dataSetAdapter?: DataSetAdapter<DataSet>) {
    super(new ListDataModel<KeyValueDataModel>([]));
  }
  async accumulate(data: IDataModel) {
    if (this.dataSetAdapter) {
      let dataset: DataSet | undefined = await this.dataSetAdapter.getDataset(this.datasetName);
      if (!dataset) {
        dataset = await this.dataSetAdapter.createDataset(this.datasetName);
      }

      return dataset.save(data);
    }
  }
}
