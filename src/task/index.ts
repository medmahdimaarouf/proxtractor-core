import { Observable } from "rxjs";
import { AgentContext, IAgentContext } from "../agents";
import { BaseDataPipe } from "../data";
import { Option } from "../decorators";
import { TaskContext } from "./context";
import { TaskObservable } from "./task-observable";

export abstract class BaseTask<T extends TaskContext<IAgentContext>> {
    @Option({ name: 'label', required: true })
    protected label: string;
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    pipe: BaseDataPipe;
    context: T;

    abstract start(context: T): TaskObservable<T>;
}

export interface OnBeforeStart {
    onBeforeStart(): void;
}

export interface OnAfterStart {
    onAfterStart(): void;
}

export { TaskContext }
export { TaskObservable }