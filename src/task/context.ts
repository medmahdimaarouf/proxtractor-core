import { Agent } from "src/core";
import { AgentContext } from "../agents/context";
import { TaskLogger } from "../logger";

export class TaskContext<T extends Agent> {
    agent: AgentContext<T>;
    logger: TaskLogger;
    constructor(agent: AgentContext<T>) {
        this.agent = agent;
    }


    public getAgent(): T {
        return this.agent.agent;
    }
}

