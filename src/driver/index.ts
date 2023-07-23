import { Agent, BrowserAgent, HttpAgent } from "./agent";

export abstract class AgentDriver {
  abstract getAgent(): Promise<Agent>;
}

export interface BrowserAgentDriver<T extends BrowserAgent> extends AgentDriver {
    getAgent(): Promise<T>;
    closeAgent(): Promise<T>;
}

export interface HttpAgentDriver<T extends HttpAgent> extends AgentDriver {
    getAgent(): Promise<T>;
}


export * from "./agent";