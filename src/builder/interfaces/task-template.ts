import { TaskTemplateMetaData } from "./task-metadata";
import { TaskPlaybook } from "./task-playbook";

export interface TaskTemplate {
  path:string,
  dataset?: string;
  bucket?: string;
  metadata: TaskTemplateMetaData;
  playbook: TaskPlaybook;
}
