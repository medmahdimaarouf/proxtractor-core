import { Logger } from "core";
import { AgentContext } from "../agents/context";

export class TaskContext<T>  {
    agentConext: AgentContext<T>;
    constructor(agent: AgentContext<T>) {
        this.agentConext = agent;
    }
}

