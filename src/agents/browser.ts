import { EventEmitter } from "events";
import { Agent } from ".";
import { AgentContext } from "./context";

export class BrowserAgent implements Agent {
    id: string;
    url: string;
    onClose: EventEmitter = new EventEmitter();
    constructor(other?: BrowserAgent) {
        this.url = other?.url || '';
        this.id = other?.id || ''
    }
}

export class BrowserAgentContext extends AgentContext<BrowserAgent> {
    page: number;
    constructor(agent: BrowserAgent, page: number) {
        super(agent);
        this.page = page;
    }
}