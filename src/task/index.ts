import { BaseDataPipe, IAgentContext } from "core";
import { Browser } from "puppeteer";
import { Option } from "../decorators";
import { TaskContext } from "./context";

export abstract class BaseTask<T extends TaskContext<IAgentContext>> {
    @Option({ name: 'label', required: true })
    protected label: string;
    @Option({ name: 'important', required: true })
    protected required: boolean = true;
    pipe: BaseDataPipe;
    context: T;
    constructor() {

    }
    abstract start(context: T): Promise<T>;
}

export interface OnBeforeStart {
    onBeforeStart(): void;
}

export interface OnAfterStart {
    onAfterStart(): void;
}






