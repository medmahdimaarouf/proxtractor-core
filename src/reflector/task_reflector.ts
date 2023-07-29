import { Reflection, Reflector } from "./reflector";

export const TASK_REFLECTION_TEMPLATE_KEY = 'task-reflection-template-key';
export const TASK_REFLECTION_TEMPLATE_URL_KEY = 'task-reflection-template-url-key';

export interface TaskReflection extends Reflection {
  template?: string;
  templateUrl?: string;
}

export class TaskReflector extends Reflector<TaskReflection>{
    reflect(): TaskReflection {
       return {
        type:'Task',
        template:Reflect.getMetadata(TASK_REFLECTION_TEMPLATE_KEY,this.target),
        templateUrl:Reflect.getMetadata(TASK_REFLECTION_TEMPLATE_URL_KEY,this.target)
       }
    }

}
