export interface Agent {

}

export abstract class BrowserAgent implements Agent {
    private wsEndPoint: string;
    private userAgent: string;

    abstract getPages<T>(): Array<T>;
    abstract getPage<T>(index: number): T;
    abstract close(): void;
}


export abstract class HttpAgent implements Agent {
    private userAgent: string;
    abstract post(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;
    abstract get(url: string, options: { params: Map<string, string>, headers: Map<string, string> }): void;

    abstract put(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;
    abstract patch(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;
    abstract delete(url: string, options: { params: Map<string, string>, body: Object, headers: Map<string, string> }): void;

}