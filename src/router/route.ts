import { Module } from "../injector";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { RouteMap, RoutesMap, TasksRoutes } from "./interfaces";

export class Route {
    tasks: Map<string, ClassDependencyContainer> = new Map();
    children: Map<string, Route> = new Map();

    constructor(public module: Module, public parent?: Route) { }
    addChild(path: string, route: Route): Route {
        this.children.set(path, route);
        return route;
    }

    addTask(path: string, taskRequest: ClassDependencyContainer): Route {
        this.tasks.set(path, taskRequest)
        return this;
    }

    get isRoot(): boolean { return !this.parent }

    public getMap(): RouteMap {
        const tasksRoutes: TasksRoutes = {};
        for (const [path, taskContainer] of this.tasks) {
            const taskTemplate = this.module.getTaskTemplate(taskContainer.metadata.ctr);
            tasksRoutes[path] = {
                path: path,
                className: taskContainer.metadata.ctr.name,
                title: taskTemplate.metadata.get('title')?.trim() || '',
                description: taskTemplate.metadata.get('description')?.trim() || '',
                version: taskTemplate.metadata.get('version')?.trim() || '',
                image:taskTemplate.metadata.get('image')?.trim() || '',
                backetName: taskTemplate.bucket,
                dataSetName: taskTemplate.dataset
            }
        }

        const childrenRoutes: RoutesMap = {};

        for (const [path, childRoute] of this.children) {
            childrenRoutes[path] = childRoute.getMap();
        }
        return {
            tasks: tasksRoutes,
            children: childrenRoutes
        };
    }
}