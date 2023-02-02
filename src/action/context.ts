import { AgentContext } from "../agents/context";

export class ActionContext<T>  {
    agentConext: AgentContext<T>;
    constructor(agent: AgentContext<T>) {
        this.agentConext = agent;
    }
}

