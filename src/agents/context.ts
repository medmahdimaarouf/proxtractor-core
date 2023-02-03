
import { Agent } from "./abstraction";

export interface IAgentContext {

}
export class AgentContext<T extends Agent> implements IAgentContext {
    public agent: T;
    constructor(agent: T) {
        this.agent = agent;
    }
}