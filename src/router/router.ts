import { filter } from 'rxjs';
import { DataSet, DataSetAdapter } from "@proxtractor/common";
import { TaskPlaybook, TaskTemplate } from '../builder';
import { Engine, WorkerOptions, TaskWorker, WorkerFactory } from "../engine";
import { Module } from "../injector";
import { ClassDependencyContainer, ProviderDependencyContainer } from "../injector/instance-wrapper";
import { TASK_ROUTE_NOTFOUND } from "./errors";

export class Router {
    tasks: Map<string, ClassDependencyContainer> = new Map();
    children: Map<string, Router> = new Map();
    get isRoot(): boolean { return !this.parent }
    get root(): Router { let root: Router = this; while (!root.isRoot) root = root.parent!; return root; }
    get paths(): string[] {
        let paths: string[] = [this.path];
        let parnet: Router | undefined = this.parent;
        while (parnet) {
            paths.unshift(parnet.path)
            parnet = parnet.parent!;
        }

        return paths;
    }
    get id(): string { return this.module.id }

    get obsolutePath(): string {
        return this.paths.filter(p => p != '/' && p != '\\').join('/').replace(/\/\//g, '/');
    }

    get engine(): Engine {
        return (this.module.get(Engine) as ProviderDependencyContainer).value;
    }

    constructor(public module: Module, public path: string, public parent?: Router) {
        this.path = path.startsWith('/') ? path : `/${path}`
    }

    getChild(path: string): Router {
        return this.children.get(path)!;
    }

    getTaskHostModule(path: string): Module {
        return this.getTask(path).host as Module;
    }
    getTaskDataSetAdapter(path: string): DataSetAdapter<DataSet> | null {
        return this.getTaskHostModule(path).injector.resolve<DataSetAdapter<DataSet>>({ token: DataSetAdapter, optional: true });
    }

    getTaskWorkers(path: string): Array<TaskWorker> {
        return Array.from(WorkerFactory.getTaskWorkers(this.getTask(path).metatype).values());
    }

    getEngine(): Engine {
        return this.module.injector.resolve({ token: Engine })!;
    }

    async runTask(path: string, options: WorkerOptions): Promise<TaskWorker> {
        const taskDependency: ClassDependencyContainer | undefined = this.findTask(path);
        if (!taskDependency) throw new Error(TASK_ROUTE_NOTFOUND(path));
        else return this.getEngine().createWorker(taskDependency.metatype, options)
    }

    public getTask(path: string): ClassDependencyContainer {
        return this.tasks.get(path)!;
    }

    public getTaskReadMe(path: string): string {
        return ''
    }

    public getTaskInputDataSchema(path: string): Object {
        return {}
    }

    public getTaskOutputDataSchema(path: string): Object {
        return {}
    }

    public getTaskQueries(path: string): Array<any> {
        return []
    }

    public getTaskPlaybook(path: string): TaskPlaybook | undefined {
        const taskTemplate: TaskTemplate | undefined = this.getTaskTemplate(path);
        return taskTemplate?.playbook;
    }

    public getTaskTemplate(path: string): TaskTemplate | undefined {
        const taskContainer: ClassDependencyContainer<any> = this.getTask(path);
        return this.module.getTaskTemplate(taskContainer.metatype);
    }


    public addChild(path: string, router: Router): Router {
        this.children.set(path.startsWith('/') ? path : `/${path}`, router);
        return router;
    }

    public addTask(path: string, taskRequest: ClassDependencyContainer): Router {
        this.tasks.set(path.startsWith('/') ? path : `/${path}`, taskRequest)
        return this;
    }

    public findTask(path: string): ClassDependencyContainer | undefined {
        return this.tasks.get(path);
    }
}