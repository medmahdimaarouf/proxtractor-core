import { TaskDataSetAdapter } from "./task-dataset-adapter.interface";
import { TaskTemplateMetaData } from "./task-metadata";
import { TaskPlaybook } from "./task-playbook";

export interface TaskTemplate {
  path:string,
  datasetAdapter?: TaskDataSetAdapter;
  bucket?: string;
  metadata: TaskTemplateMetaData;
  playbook: TaskPlaybook;
}
