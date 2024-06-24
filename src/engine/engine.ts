import { PrxContainer } from "src/injector/container";
import { TaskWorker } from "./task-worker";
import { Type } from "@proxtractor/common";

export class Engine {
    constructor(private container: PrxContainer) {}
  
    runTask(task: Type<any>): TaskWorker {
      return new TaskWorker().run();
    }
  }
  