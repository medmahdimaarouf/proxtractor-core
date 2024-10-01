import { TaskMetaData } from "@proxtractor/common";
import *as http from "http";
import { PrxContainer } from "src/injector";
import { Router } from "src/router";

export interface RouteTaskDefinition {
    metadata: TaskMetaData;
    name: string;
}
export type RouteTasksDefinition = Map<string, RouteTaskDefinition>;

export interface RouteMap {
    routes: RoutesDefinition;
    tasks: RouteTasksDefinition;
}

export type RoutesDefinition = Map<string, RouteMap>;

export abstract class HttpAdapter {
    protected httpServer: http.Server;
    constructor(protected container: PrxContainer) { }
    stop(): void {
        this.httpServer.close();
    }

    listen(port: number, callbac?: () => void) {
        this.httpServer.listen(port, callbac);
    }

    buildRouteMap(router: Router): RouteMap {
        const routesDefinition: RoutesDefinition = new Map();
        const routeTasksDefinition: RouteTasksDefinition = new Map();

        for (const [path, taskRequest] of router.requests) {
            routeTasksDefinition.set(path, { name: taskRequest.metadata.ctr.name, metadata: taskRequest.metadata as TaskMetaData });
        }
        for (const [path, child] of router.children) {
            routesDefinition.set(path, this.buildRouteMap(child));
        }

        return {
            tasks: routeTasksDefinition,
            routes: routesDefinition,
        }
    }
}