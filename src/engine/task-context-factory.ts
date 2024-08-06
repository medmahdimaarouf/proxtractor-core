import { TaskContext } from "@proxtractor/common";

export class TaskContextFactory {
  createContext(): TaskContext {
    return new TaskContext();
  }
}
