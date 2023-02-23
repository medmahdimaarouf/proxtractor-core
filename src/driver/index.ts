import { BrowserAgent } from "../agents";

export abstract class BrowserDriver<T extends BrowserAgent>{
    abstract getAgent(): T;
    abstract closeAgent(): void;
}

export * from "./decorators";