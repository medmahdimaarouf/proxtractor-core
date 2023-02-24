import { Observable } from "rxjs";
import { Agent, IAgentContext } from "../agents";
import { ActionContext } from "./context";
import { Option } from "./decorators";
import { ActionObservable } from "./action-observable";

export abstract class BaseAction<T extends Agent> {
    @Option({ name: 'label', required: true })
    protected label: string;
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    context: T;

    abstract start(context: ActionContext<T>): Observable<ActionContext<T>>;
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