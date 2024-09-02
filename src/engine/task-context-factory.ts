import { TaskContext } from "@proxtractor/common";
import { RootTaskContext } from "./root-task-context";

export class TaskContextFactory {
  createContext(): TaskContext {
    return new RootTaskContext();
  }
}
