import { Agent } from ".";
import { AgentContext } from "./context";

export class HttpAgent implements Agent {

}

export class HttpAgentContext extends AgentContext<HttpAgent> {
    constructor(agent: HttpAgent) {
        super(agent);
    }
}