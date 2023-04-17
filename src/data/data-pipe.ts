import { IDataSchemaNode } from "./data-schema";

export abstract class BaseDataPipe<T extends IDataSchemaNode> {
    protected data: T;
    constructor(data?: T) {
        this.data = data!;
    }
    setData(data: T): void {
        this.data = data;
    }
    getData(): T { return this.data; }
    public abstract accumulate(data: IDataSchemaNode, argKey?: string): void;
}
