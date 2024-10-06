import { TasksRoutes } from "./route-task-map.interface";

export interface RouteMap {
  tasks: TasksRoutes;
  children?: RoutesMap
}

export type RoutesMap = Record<string, RouteMap>;

