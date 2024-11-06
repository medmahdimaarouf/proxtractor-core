import { TaskContext } from "@proxtractor/common";
import { Subject } from "rxjs";
import { uid } from "uid";
import { TaskTemplate } from "../builder";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector/module";
import { ConsoleLogger } from "../services";
import { WorkerStatus } from "./interfaces";
import { PrxWorkerEvent } from "./interfaces/task-worker-event.interface";
import { PrxEventType } from "./interfaces/worker-event-type.interface";
import { TaskContextFactory } from "./task-context-factory";
import { TaskPlaybookWorker } from "./worker-node";
import { WorkerPerfermance } from "./wroker-perfermance";

export class TaskWorker {
  id: string;
  status: WorkerStatus = WorkerStatus.PENDING;
  perfermace: WorkerPerfermance = new WorkerPerfermance();

  logger: ConsoleLogger = new ConsoleLogger();
  contextFactory: TaskContextFactory = new TaskContextFactory();

  createdAt: Date = new Date();
  protected subject: Subject<PrxWorkerEvent<any>> = new Subject();

  constructor(private hostModule: Module, private template: TaskTemplate) {
    this.id = uid(6);
  }

  stop(): void {
    throw new Error("method not implemented");
    this.subject.next({ type: 'stop', data: null, target: this })
  }
  idle(): void {
    throw new Error("method not implemented");
    this.status = WorkerStatus.PENDING;
    this.subject.next({ type: 'idle', data: null, target: this });
  }
  terminate(): void {
    throw new Error("method not implemented");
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
      this.subject.next({ type: 'start', data: context, target: this })
      const taskPlaybookWorker: TaskPlaybookWorker = new TaskPlaybookWorker(taskDataPipeContainer, this.template);
      return new Promise(async (resolve, reject) => {
        return await taskPlaybookWorker.run(context).then(context => {
          this.perfermace.endTiming();
          this.status = WorkerStatus.TERMINATED;
          this.subject.next({ type: 'terminate', data: context, target: this });
          this.subject.complete();
          resolve(context);
        }, error => {
          this.perfermace.endTiming();
          this.status = WorkerStatus.CRASHED;
          this.subject.next({ type: 'crashed', data: error, target: this });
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
