import { AgentContext } from "../agents/context";
import { TaskLogger } from "../logger";

export class TaskContext<T>  {
    agentConext: AgentContext<T>;
    logger: TaskLogger;
    constructor(agent: AgentContext<T>) {
        this.agentConext = agent;
    }
}

