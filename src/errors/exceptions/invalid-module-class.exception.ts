import { INVALID_CLASS_IN_MODULE } from "../messages";
import { RuntimeException } from "./runtime.exception";

export class UnknownClassInModuleException extends RuntimeException {
  constructor(moduleName: string, className: string) {
    super(INVALID_CLASS_IN_MODULE(moduleName, className));
  }
}
