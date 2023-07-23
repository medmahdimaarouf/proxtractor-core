import { Agent } from "../agents";
import { Logger, SystemLogger } from "../logger";

export interface IActionContext {

}

export class ActionContext implements IActionContext {
    parent?: IActionContext;
    data: Map<string, any> = new Map();
    logger: Logger;
    constructor(parent?: IActionContext, logger?: Logger) {
        this.parent = parent;
        this.logger = logger || new SystemLogger();
    }
}

