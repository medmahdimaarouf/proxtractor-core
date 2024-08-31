import { CIRCULAR_MODULE_DEPENDENCY_MESSAGE, INVALID_CLASS_IN_MODULE as INVALID_CLASS_IN_MODULE_MESSSAGE, INVALID_MODULE_EXPORT_MESSAGE, INVALID_MODULE_MESSAGE, INVALID_PROVIDER_MESSAGE } from "../messages";
import { RuntimeException } from "./runtime.exception";

export class UnknownClassInModuleException extends RuntimeException {
  constructor(moduleName: string, className: string) {
    super(INVALID_CLASS_IN_MODULE_MESSSAGE(moduleName, className));
  }
}

export class InvalidModuleException extends RuntimeException {
  constructor(name:string,parent?:string) {
    super(INVALID_MODULE_MESSAGE(name, parent));
  }
}

export class InvalidModuleExportException extends RuntimeException {
  constructor(name:string,parent?:string) {
    super(INVALID_MODULE_EXPORT_MESSAGE(name, parent));
  }
}

export class InvalidProviderException extends RuntimeException {
  constructor(provider: Object,moduleName:string) {
    super(INVALID_PROVIDER_MESSAGE(provider,moduleName));
  }
}

export class ModuleCircularDependecyException extends RuntimeException {
  constructor(name: string, parent: string) {
    super(CIRCULAR_MODULE_DEPENDENCY_MESSAGE(name, parent));
  }
}