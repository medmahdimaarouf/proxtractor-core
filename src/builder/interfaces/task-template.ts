import { ReflectiveInjector } from "../../injector/injector";
import { TaskTemplateMetaData } from "./task-metadata";
import { TaskPlaybook } from "./task-playbook";



export interface TaskTemplate {
  metadata: TaskTemplateMetaData;
  playbook: TaskPlaybook;
}
