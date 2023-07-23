export class Agent {
    private userAgent: string;

}

export abstract class BrowserAgent extends Agent {
    private wsEndPoint: string;

    abstract getPages<T>(): Promise<Array<T>>;
    abstract getPage<T>(index: number): Promise<T>;
    abstract newPage<T>(): Promise<T>;
    abstract close(): void;
}

export abstract class HttpAgent extends Agent {
    abstract post<T>(url: string, options?: { params?: Map<string, string>, body?: Object, headers?: Map<string, string> }): Promise<T>;
    abstract get<T>(url: string, options?: { params?: Map<string, string>, headers?: Map<string, string> }): Promise<T>;
    abstract put<T>(url: string, options?: { params?: Map<string, string>, body?: Object, headers?: Map<string, string> }): Promise<T>;
    abstract patch<T>(url: string, options?: { params?: Map<string, string>, body?: Object, headers?: Map<string, string> }): Promise<T>;
    abstract delete<T>(url: string, options?: { params?: Map<string, string>, body?: Object, headers?: Map<string, string> }): Promise<T>;

}

export abstract class AgentException extends Error {
    kind: string;
    constructor(error: Error) {
        super()
        this.name = error.name;
        this.message = error.message;
        this.stack = error.stack;
    }
}