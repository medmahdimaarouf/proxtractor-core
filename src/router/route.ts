import { Engine } from "../engine";
import { Module } from "../injector";
import { ClassDependencyContainer, ProviderDependencyContainer } from "../injector/instance-wrapper";

export class Route {
    tasks: Map<string, ClassDependencyContainer> = new Map();
    children: Map<string, Route> = new Map();

    get isRoot(): boolean { return !this.parent }
    get root(): Route {
        let root: Route = this;
        while (!root.isRoot) root = root.parent!;
        return root;
    }

    constructor(public module: Module, public parent?: Route) { }

    get engine(): Engine {
        return (this.module.get(Engine) as ProviderDependencyContainer).value;
    }

    public addChild(path: string, route: Route): Route {
        this.children.set(path, route);
        return route;
    }

    public addTask(path: string, taskRequest: ClassDependencyContainer): Route {
        this.tasks.set(path, taskRequest)
        return this;
    }

    public findTask(path: string): ClassDependencyContainer | undefined {
        return this.tasks.get(path);
    }
}