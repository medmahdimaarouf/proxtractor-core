import { TaskTemplateMetaData } from "src/builder";

export interface TaskRouteMetaData{

}
export interface TaskRoute {
    path: string;
    className: string;
    title:string;
    description:string;
    version:string;
    image:string;
    backetName?: string,
    dataSetName?: string
}

export type TasksRoutes = Record<string, TaskRoute>