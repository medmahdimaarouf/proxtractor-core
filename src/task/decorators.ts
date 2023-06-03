
import * as path from "path";

export const TASK_DECORATOR_NAME_KEY = 'task-name';
export const TASK_DECORATOR_TEMPLATE_KEY = 'task-template-path';


export interface TaskDecoratorOptions {
    template: string,
}

export function PrxTask(options: TaskDecoratorOptions) {
    const base_path = __dirname;
    return function (constructor: Function) {
        Reflect.defineMetadata("instanceOf", "Task", constructor)
        Reflect.defineMetadata(TASK_DECORATOR_NAME_KEY, constructor.name, constructor);
        Reflect.defineMetadata(TASK_DECORATOR_TEMPLATE_KEY, path.join(base_path, options.template), constructor);
    };
}
