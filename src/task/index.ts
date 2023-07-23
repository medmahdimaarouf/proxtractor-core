import { Observable } from "rxjs";

interface TaskBeforeStartLifeCycle {
    onBeforeStart(): void;
}

interface TaskAfterStartLifeCycle {
    onAfterStart(): void;
}

export { TaskBeforeStartLifeCycle }
export { TaskAfterStartLifeCycle }
export * from "./decorators";
