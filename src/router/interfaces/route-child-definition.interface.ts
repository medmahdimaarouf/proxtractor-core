import { ClassDependencyContainer } from "../../injector/instance-wrapper";

export interface RouteChildDefinition {
    path: string;
    taskContainer: ClassDependencyContainer;
}

export type RouteChildrenDefinition = RouteChildDefinition[];