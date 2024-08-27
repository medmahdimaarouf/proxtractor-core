import { TaskPlaybookNode } from "./task-playbook-node";

export class TaskPlaybook extends Set<TaskPlaybookNode> {
  constructor() {
    super();
  }

  getNodeById(id: string): TaskPlaybookNode | undefined {
    for (let node of this) {
      if (node.id === id) return node;
    }
    return undefined;
  }
}
