export class Agent {
    private userAgent: string;

}

export abstract class BrowserAgent extends Agent {
    private wsEndPoint: string;

    abstract getPages<T>(): Promise<Array<T>>;
    abstract getPage<T>(index: number): Promise<T>;
    abstract getNewPage<T>(): Promise<T>;
    abstract getCurrentPage<T>(): Promise<T>;
    abstract close(): void;
}


export abstract class HttpAgent extends Agent {
    abstract post(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;
    abstract get(url: string, options: { params: Map<string, string>, headers: Map<string, string> }): void;

    abstract put(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;
    abstract patch(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;
    abstract delete(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;

}