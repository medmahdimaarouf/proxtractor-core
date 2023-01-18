import { Data } from "./data-pipe";

export abstract class BaseDataPipe<T extends Data> {
    protected data: T;
    constructor(data: T) {
        this.data = data;
    }
    public abstract accumulate(data: Data, argKey?: string): void;
}

