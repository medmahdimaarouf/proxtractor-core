import { AgentContext } from "../agents/context";
import { Agent } from "../agents";

export interface IActionContext {

}

export class ActionContext<T extends Agent> implements IActionContext {
    agent: T;
    constructor(agent: T) {
        this.agent = agent;
    }
}

