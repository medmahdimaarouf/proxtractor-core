
import * as path from "path";

export const TASK_DECORATOR_NAME_KEY = 'task-name';
export const TASK_DECORATOR_TEMPLATE_KEY = 'task-template-path';
export const TASK_DECORATOR_MODULE_KEY = 'task-module';
export interface TaskDecoratorOptions {
    template: string,
}

export function PrxTask(options: TaskDecoratorOptions) {
    let baseUrl = (new Error()).stack!.split("\n")[2].split(' ').pop()?.trim();
    baseUrl = baseUrl?.substring(1,baseUrl.length-2);
    let paths = baseUrl?.split('\\');
    paths?.pop();
    baseUrl = paths?.join('\\').substring(0,paths.join('\\').length);
    return function (constructor: Function) {
        Reflect.defineMetadata("instanceOf", "Task", constructor)
        Reflect.defineMetadata(TASK_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(TASK_DECORATOR_TEMPLATE_KEY, path.join(String(baseUrl), options.template), constructor);
    };
}