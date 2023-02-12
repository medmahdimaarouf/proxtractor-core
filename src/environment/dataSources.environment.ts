export interface DataSourcesEnvironment {
    uri: string,
    name: string,
    protocol?: string,
    connectionRetry?: number
}