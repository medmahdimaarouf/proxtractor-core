import { Agent, BrowserAgent, HttpAgent } from "../agents";

export interface IDriverConfiguration {

}

export class ConfiguredDriver<C extends IDriverConfiguration> {
    protected conig: C;
    constructor(c: C) {
        this.conig = c;
    }
    static forRoot<C extends IDriverConfiguration>(c: IDriverConfiguration): ConfiguredDriver<IDriverConfiguration> {
        return new ConfiguredDriver(c);
    }
    static forChild<C extends IDriverConfiguration>(c: IDriverConfiguration): ConfiguredDriver<IDriverConfiguration> {
        return new ConfiguredDriver(c);
    }
}

export interface AgentDriver<T extends Agent> {
    load(): AgentDriver<T>;
}

export interface BrowserAgentDriver<T extends BrowserAgent> extends AgentDriver<T> {
    getAgent(): Promise<T>;
    closeAgent(): void;
}

export interface HttpBrowserAgentDriver<T extends HttpAgent> extends AgentDriver<T> {

}

export * from "./decorators";

// https://stackoverflow.com/questions/52518125/workaround-for-accessing-class-type-arguments-in-static-method-in-typescript