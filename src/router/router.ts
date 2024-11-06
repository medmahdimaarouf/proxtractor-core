import { Engine, TaskWorker } from "../engine";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Module } from "../injector";
import { TASK_ROUTE_NOTFOUND } from "./errors";
import { RunTaskRequestOptions, RouterMap, TasksMaps, Worker } from "./interfaces";
import { Route } from "./route";
import { Task } from "./interfaces/task.interface";
import { DataSet, DataSetAdapter } from "@proxtractor/common";

export class Router {

    get isRoot(): boolean { return !this.parent }
    get root(): Router { let root: Router = this; while (!root.isRoot) root = root.parent!; return root; }

    constructor(public route: Route, public parent?: Router) { }

    getModule(): Module {
        return this.route.module;
    }

    getTask(path: string): Task {
        const taskContainer = this.route.findTask(path)!;
        const taskTemplate = this.route.module.getTaskTemplate(taskContainer.metadata.ctr);
        return {
            className: taskContainer.metadata.ctr.name,
            title: taskTemplate.metadata.get('title')?.trim() || '',
            description: taskTemplate.metadata.get('description')?.trim() || '',
            version: taskTemplate.metadata.get('version')?.trim() || '',
            image: taskTemplate.metadata.get('image')?.trim() || '',
            backetName: taskTemplate.bucket,
            dataSetName: taskTemplate.dataset
        }
    }

    getChild(path: string): Router {
        const childRoute = this.route.children.get(path)!;
        return new Router(childRoute, this);
    }

    getMap(): RouterMap {
        const tasks: Record<string, Task> = {};
        const taskMaps: TasksMaps = {};

        Array.from(this.route.tasks.keys()).forEach(path => {
            tasks[path] = this.getTask(path);
        })

        Array.from(this.route.children.keys()).forEach(path => {
            taskMaps[path] = this.getChild(path).getMap();
        })

        return {
            tasks: tasks,
            children: taskMaps
        };
    }

    getTaskHostModule(path: string): Module {
        return this.getTaskContainer(path).host as Module;
    }
    getTaskDataSetAdapter(path: string): DataSetAdapter<DataSet> | undefined {
        return this.getTaskHostModule(path).injector.resolve<DataSetAdapter<DataSet>>({ token: DataSetAdapter, optional: true });
    }

    getTaskWorkers(path: string): Array<Worker> {
        return this.getEngine().getTaskWorkers(this.getTaskContainer(path).metatype).map(worker => ({
            id: worker.id,
            status: worker.status,
            createdAt: worker.createdAt.getTime()
        }));
    }

    getEngine(): Engine {
        return this.getModule().injector.resolve({ token: Engine });
    }

    async runTask(path: string, options: RunTaskRequestOptions): Promise<Worker> {
        const taskDependency: ClassDependencyContainer | undefined = this.route.findTask(path);
        if (!taskDependency) throw new Error(TASK_ROUTE_NOTFOUND(path));
        else {
            return new Promise<Worker>((resolve, reject) => {
                this.getEngine().buildTaskWorker(taskDependency.metatype, options).then(worker => {
                    worker.start();
                    resolve ({
                        id: worker.id,
                        status: worker.status,
                        createdAt: worker.createdAt.getTime(),
                    });
                }).catch(reject)
            });
        }
    }

    private getTaskContainer(path: string): ClassDependencyContainer {
        return this.route.tasks.get(path)!;
    }

}