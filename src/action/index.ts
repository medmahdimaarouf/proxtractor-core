import { Observable } from "rxjs";
import { AgentContext, IAgentContext } from "../agents";
import { BaseDataPipe } from "../data";
import { Option } from "./decorators";
import { ActionContext } from "./context";
import { ActionObservable } from "./task-observable";

export abstract class BaseAction<T extends ActionContext<IAgentContext>> {
    @Option({ name: 'label', required: true })
    protected label: string;
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    context: T;

    abstract start(context: T): Observable<T>;
}

export interface OnBeforeStart {
    onBeforeStart(): void;
}

export interface OnAfterStart {
    onAfterStart(): void;
}

export { ActionContext }
export { ActionObservable }
export * from "./decorators";