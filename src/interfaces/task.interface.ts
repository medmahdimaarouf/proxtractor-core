export interface TaskScriptNode {
  action: string;
  ref: string;
  args: Map<string, string>;
  body: Array<TaskScriptNode>;
}

export interface Task {
  instance: any;
  description: string;
  name: string;
  script: Array<TaskScriptNode>;
}
