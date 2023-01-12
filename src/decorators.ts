
export interface TaskDecoratorOptions {
    name: string,
    dataPipe?: Object,
}

export interface TaskOptionDecoratorOptions {
    name: string;
    required?: boolean;
    default?: any
}

export interface TaskDataSourceDecoratorOptions {
    name: string;
}

export function Task(options: TaskDecoratorOptions) {
    return function (constructor: Function) {
        Reflect.defineMetadata('name', options.name, constructor);
        Reflect.defineMetadata('pipe', options.dataPipe, constructor);
    };
}

export function Option(options: TaskOptionDecoratorOptions): PropertyDecorator {
    return function (target, property) {
        var classConstructor = target.constructor;
        let taskOptions: any[] = Reflect.getMetadata('options', classConstructor) || [];
        if (!options.name) options.name = property.toString();
        taskOptions.push(options);

        Reflect.defineMetadata('options', taskOptions, classConstructor);
    };
}

export function DataSource(options: TaskDataSourceDecoratorOptions) {
    return function (c: any, v: any) {
    };
}

