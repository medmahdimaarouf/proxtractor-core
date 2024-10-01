import { ClassDependencyContainer } from "src/injector/instance-wrapper";

export class Router {
    requests: Map<string, ClassDependencyContainer> = new Map();
    children: Map<string, Router> = new Map();

    addChild(path: string, route: Router): Router {
        this.children.set(path, route);
        return route;
    }

    addRequest(path: string, taskRequest: ClassDependencyContainer): Router {
        this.requests.set(path, taskRequest)
        return this;
    }
}