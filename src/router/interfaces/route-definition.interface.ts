import { RouteChildDefinition } from "./route-child-definition.interface";

export interface RouteDefinition {
  path: string;
  children?: Map<string, RouteChildDefinition>;
}

