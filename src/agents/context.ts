
import { Agent } from "./abstraction";

/**
 * @deprecated The class should not be used
 */
export interface IAgentContext {

}

/**
 * @deprecated The class should not be used
 */
export class AgentContext<T extends Agent> implements IAgentContext {
    public agent: T;
    constructor(agent: T) {
        this.agent = agent;
    }
}