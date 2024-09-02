import { TaskContext } from "@proxtractor/common";

export class RootTaskContext extends TaskContext {
    clone(other?: unknown): RootTaskContext {
        return new RootTaskContext();
    }
}