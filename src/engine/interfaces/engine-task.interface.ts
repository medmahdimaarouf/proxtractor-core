import { TaskMetaData } from "@proxtractor/common";
import { TaskTemplate } from "../../builder/interfaces/task-template";

export interface EngineTask {
  metadata: TaskMetaData;
  instance: any;
}
