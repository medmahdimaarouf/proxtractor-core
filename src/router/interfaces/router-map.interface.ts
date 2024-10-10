import { Task } from "./task.interface";

export interface RouterMap {
  tasks: Record<string, Task>;
  children?: TasksMaps;
}

export type TasksMaps = Record<string, RouterMap>;

