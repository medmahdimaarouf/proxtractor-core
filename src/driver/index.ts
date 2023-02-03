export abstract class BrowserDriver<T>{
    abstract getAgent(): T;
    abstract closeAgent(): void;
}