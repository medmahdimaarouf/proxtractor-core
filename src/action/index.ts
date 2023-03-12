import { Observable } from "rxjs";
import { Agent } from "../agents";
import { BaseDataPipe, IDataSchemaNode } from "../data";
import { ActionObservable } from "./action-observable";
import { ActionContext } from "./context";
import { Option } from "./decorators";

export abstract class Action<A extends Agent> {
    @Option({ name: 'label', required: true })
    protected label: string;
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    context: A;

    abstract start(context: ActionContext<A>): ActionObservable<ActionContext<A>>;
}

export abstract class DataAction<A extends Agent, D extends IDataSchemaNode> extends BaseDataPipe<D> {
    @Option({ name: 'label', required: true })
    protected label: string;
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    context: A;

    abstract start(context: ActionContext<A>): ActionObservable<ActionContext<A>>;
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
