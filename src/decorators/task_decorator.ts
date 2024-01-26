import * as path from "path";
import { TASK_REFLECTION_TEMPLATE_KEY, TASK_REFLECTION_TEMPLATE_URL_KEY } from "src/reflector/task_reflector";
import { REFLECTOR_TYPE_KEY } from "../constants";

export interface TaskDecoratorOptions {
  template?: string;
  templateUrl?: string;
}

export function PrxTask(options: TaskDecoratorOptions): ClassDecorator {
  let baseUrl = new Error().stack!.split("\n")[2].split(" ").pop()?.trim();
  baseUrl = baseUrl?.substring(1, baseUrl.length - 2);
  let paths = baseUrl?.split("\\");
  paths?.pop();
  baseUrl = paths?.join("\\").substring(0, paths.join("\\").length);
  return function (constructor: Function) {
    Reflect.defineMetadata(REFLECTOR_TYPE_KEY, "Task", constructor);
    Reflect.defineMetadata(TASK_REFLECTION_TEMPLATE_KEY, options.template || null, constructor);
    Reflect.defineMetadata(TASK_REFLECTION_TEMPLATE_URL_KEY, options.templateUrl ? path.join(String(baseUrl), options.templateUrl) : null, constructor);
  };
}
