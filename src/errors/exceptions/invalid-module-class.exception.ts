import { INVALID_CLASS_IN_MODULE as INVALID_CLASS_IN_MODULE_MESSSAGE, INVALID_MODULE_MESSAGE } from "../messages";
import { RuntimeException } from "./runtime.exception";

export class UnknownClassInModuleException extends RuntimeException {
  constructor(moduleName: string, className: string) {
    super(INVALID_CLASS_IN_MODULE_MESSSAGE(moduleName, className));
  }
}

export class InvalidModuleException extends RuntimeException{
  constructor(name:string,parent?:string){
    super(INVALID_MODULE_MESSAGE(name,parent));
  }
}
