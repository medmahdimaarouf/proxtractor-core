import { AgentContext } from "../agents/context";
import { Agent } from "../agents";

export class ActionContext<T extends Agent>  {
    agent: T;
    constructor(agent: T) {
        this.agent = agent;
    }
}

