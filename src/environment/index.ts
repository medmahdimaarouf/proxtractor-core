import { AgentEnvironment } from "./agent.environment";
import { DataSourcesEnvironment } from "./dataSources.environment";
import { StorageEnvironment } from "./storage.environment";

export interface Environment {
    agent?: AgentEnvironment,
    storage?: StorageEnvironment,
    dataSources?: DataSourcesEnvironment
}

export * from "./agent.environment";
export * from "./dataSources.environment";
export * from "./storage.environment";