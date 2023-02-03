import { Logger } from "../logger";
import { AgentContext } from "../agents/context";
import { Agent } from "../agents";

export class TaskContext<T extends Agent>  {
    agentConext: AgentContext<T>;
    constructor(agent: AgentContext<T>) {
        this.agentConext = agent;
    }
}

