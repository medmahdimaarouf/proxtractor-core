import { AgentContext } from "../agents/context";
import { Agent } from "../agents";

export interface IActionContext {

}

export class ActionContext<T extends Agent> implements IActionContext {
    agent: T;
    parent?: IActionContext;
    constructor(agent: T, parent?: IActionContext) {
        this.agent = agent;
        this.parent = parent;
    }
}

