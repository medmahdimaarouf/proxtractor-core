import { TASK_BUILD_EXCEPTION_MESSAGE } from "../messages";
import { RuntimeException } from "./runtime.exception";

export class TaskBuildException extends RuntimeException {
    constructor(taskName:string,templatePath:string, moduleName: string,message:String) {
      super(TASK_BUILD_EXCEPTION_MESSAGE(taskName,templatePath,moduleName,message));
    }
  }

