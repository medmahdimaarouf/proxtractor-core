import { DataSet, DataSetAdapter, Scope, TaskContext } from "@proxtractor/common";
import * as os from "os";
import { Subject } from "rxjs";
import { uid } from "uid";
import { TaskTemplate } from "../builder";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { ConsoleLogger, LoggerService } from "../services";
import { PrxEventType, PrxWorkerEvent, WorkerOptions, WorkerStatus } from "./interfaces";
import { TaskContextFactory } from "./task-context-factory";
import { TaskPlaybookWorker } from "./worker-node";
import { WorkerPerfermance } from "./wroker-perfermance";

export class TaskWorker {
  id: string;
  status: WorkerStatus = WorkerStatus.PENDING;
  perfermace: WorkerPerfermance = new WorkerPerfermance();
  contextFactory: TaskContextFactory = new TaskContextFactory();
  createdAt: Date = new Date();
  user: {
    username: string;
    id: string;
  };

  logger: LoggerService;

  get hostModule(): Module {
    return this.container.host as Module;
  }

  get dataSetAdapter(): DataSetAdapter<DataSet> | null {
    return this.hostModule.injector.resolve({ token: DataSetAdapter, optional: true, scope: Scope.DEFAULT }) || null;
  }

  protected subject: Subject<PrxWorkerEvent<any>> = new Subject();

  constructor(public readonly container: ClassDependencyContainer, public readonly template: TaskTemplate, options?: WorkerOptions) {
    this.id = uid(6);
    this.user = { id: os.userInfo().uid.toString(), username: os.userInfo().username };
    this.logger = options?.logger || new ConsoleLogger();
  }

  stop(): void {
    this.subject.next({ type: 'stop', data: null, target: this })
  }
  idle(): void {
    this.status = WorkerStatus.PENDING;
    this.subject.next({ type: 'idle', data: null, target: this });
  }
  terminate(): void {
    this.status = WorkerStatus.TERMINATED;
    this.subject.next({ type: 'terminate', data: null, target: this });
    this.subject.complete();
  }

  async start(): Promise<TaskContext> {
    const context = this.initializeContext();
    const taskDataPipeContainer: ClassDependencyContainer | undefined = this.hostModule.get("task-data-pipe") as ClassDependencyContainer;
    if (!taskDataPipeContainer) throw new Error(`Task data pipe not found in your module , please import CommonModule from @proxtractor/common in your task module`);
    else {
      this.perfermace.startTiming()
      this.status = WorkerStatus.RUNNING;
      this.logger.log(`Running task ${this.template.metadata.get("title")}.`);
      this.subject.next({ type: 'start', data: context, target: this })
      const taskPlaybookWorker: TaskPlaybookWorker = new TaskPlaybookWorker(taskDataPipeContainer, this.template, this.logger);
      return new Promise(async (resolve, reject) => {
        //const instance = this.
        // apply task lifecycles.
        return await taskPlaybookWorker.run(context).then(context => {
          this.perfermace.endTiming();
          this.status = WorkerStatus.TERMINATED;
          this.subject.next({ type: 'terminate', data: context, target: this });
          this.subject.complete();
          this.logger.log(`Task ${this.template.metadata.get("title")} has been completed .`);
          resolve(context);
        }, error => {
          this.perfermace.endTiming();
          this.status = WorkerStatus.CRASHED;
          this.subject.next({ type: 'crashed', data: error, target: this });
          this.logger.log(`Task ${this.template.metadata.get("title")} has been failed .`);
          this.subject.complete();
          reject(error);
        });
      })
    }
  }

  private initializeContext(): TaskContext {
    return this.contextFactory.createContext();
  }

  listen(type: PrxEventType, handler: (event?: PrxWorkerEvent<any>) => void) {
    this.subject.subscribe(event => {
      if (type === event.type) handler(event);
    })
  }
}

/*
 async start(): Promise<TaskContext> {
    const context = this.initializeContext();
    const taskDataPipeContainer: ClassDependencyContainer | undefined = this.hostModule.get("task-data-pipe") as ClassDependencyContainer;
    if (!taskDataPipeContainer) throw new Error(`Task data pipe not found in your module , please import CommonModule from @proxtractor/common in your task module`);
    else {
      this.perfermace.startTiming()
      this.status = WorkerStatus.RUNNING;
      this.subject.next({ type: 'start', data: context, target: this })
      const taskPlaybookWorker: TaskPlaybookWorker = new TaskPlaybookWorker(taskDataPipeContainer, this.template);
      return taskPlaybookWorker.run(context);
    }
  }

*/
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
