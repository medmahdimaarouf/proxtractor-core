import { TaskMetaData } from "@proxtractor/common";

export interface EngineTask {
  dataset:string;
  metadata: TaskMetaData;
  instance: any;
}
