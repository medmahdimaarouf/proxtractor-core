import { Observable } from "rxjs";
import { TaskContext } from "./context";
import { TaskObservable } from "./task-observable";

interface TaskBeforeStartLifeCycle {
    onBeforeStart(): void;
}

interface TaskAfterStartLifeCycle {
    onAfterStart(): void;
}

export { TaskContext }
export { TaskObservable }
export { TaskBeforeStartLifeCycle }
export { TaskAfterStartLifeCycle }
export * from "./decorators";
