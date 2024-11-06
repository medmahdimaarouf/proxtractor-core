import { INVALID_RESSOURCE_NAME_EXCEPTION_MESSAGE } from "../messages";
import { RuntimeException } from "./runtime.exception";

export class InvalidRessourceNameException extends RuntimeException {
    constructor(ressourceName:string,ressourcePath:string) {
      super(INVALID_RESSOURCE_NAME_EXCEPTION_MESSAGE(ressourceName,ressourcePath));
    }
  }

