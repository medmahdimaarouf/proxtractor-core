import { Agent } from "../agents";
import { IDataSchemaNode } from "../data";
import { ActionObservable } from "./action-observable";
import { ActionContext } from "./context";
import { Option } from "./decorators";

export abstract class Action<A extends Agent> {
    [key: string]: any;
    @Option({ name: 'label', required: true })
    protected label: string = '';
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    agent: A;

    abstract start(context: ActionContext<A>): ActionObservable<ActionContext<A>>;
}

export abstract class DataAction<A extends Agent, D extends IDataSchemaNode> extends Action<A> {
    @Option({ name: 'label', required: true })
    protected label: string = '';
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    agent: A;
    protected data: D;

    setData(data: D): void {
        this.data = data;
    }
    getData(): D { return this.data; }

    public abstract accumulate(data: IDataSchemaNode, argKey?: string): void;
}

export interface OnBeforeStart {
    onBeforeStart(): void;
}

export interface OnAfterStart {
    onAfterStart(): void;
}

export * from "./decorators";
export { ActionContext };
export { ActionObservable };

