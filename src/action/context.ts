import { AgentContext } from "../agents/context";
import { Agent } from "../agents";
import { Logger, SystemLogger } from "../logger";

export interface IActionContext {

}

export class ActionContext<T extends Agent> implements IActionContext {
    agent: T;
    parent?: IActionContext;
    data: Map<string, any> = new Map();
    logger: Logger;
    constructor(agent: T, parent?: IActionContext, logger?: Logger) {
        this.agent = agent;
        this.parent = parent;
        this.logger = logger || new SystemLogger();
    }
}

