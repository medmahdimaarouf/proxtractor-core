import { Agent } from ".";

export class AgentContext<T extends Agent> {
    agent: T;
    constructor(agent: T) {
        this.agent = agent;
    }
}



