import { Injector } from "../../injector";
import { ClassDependencyContainer } from "../../injector/instance-wrapper";

export interface TaskDataSetAdapter { datasetName: string, injector: Injector<ClassDependencyContainer> }