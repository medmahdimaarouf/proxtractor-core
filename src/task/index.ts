import { Observable } from "rxjs";
import { TaskContext } from "./context";
import { TaskObservable } from "./task-observable";

export abstract class Task {

}

interface TaskBeforeStartLifeCycle {
    onBeforeStart(): void;
}

interface TaskAfterStartLifeCycle {
    onAfterStart(): void;
}

export { TaskContext }
export { TaskObservable }
export { TaskBeforeStartLifeCycle as OnBeforeStart }
export { TaskAfterStartLifeCycle as OnAfterStart }
export * from "./decorators";
