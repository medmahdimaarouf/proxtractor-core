
import { TaskDecoratorKeys } from "../configuration/decorators";
import * as path from "path";

export interface TaskDecoratorOptions {
    name?: string,
    template: string,
}

export function PrxTask(options: TaskDecoratorOptions) {
    const base_path = __dirname;
    return function (constructor: Function) {
        Reflect.defineMetadata("instanceOf", "Task", constructor)
        Reflect.defineMetadata(TaskDecoratorKeys.TASK_DECORATOR_NAME_KEY, options.name, constructor);
        Reflect.defineMetadata(TaskDecoratorKeys.TASK_DECORATOR_TEMPLATE_KEY, path.join(base_path, options.template), constructor);
    };
}
