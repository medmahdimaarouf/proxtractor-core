/**
 * Class Agent take T native agent type .
 */

export interface IAgentContext {

}
export class AgentContext<T> implements IAgentContext {
    public agent: T;
    constructor(agent: T) {
        this.agent = agent;
    }
}