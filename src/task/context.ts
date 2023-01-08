import { Agent } from "src/agents";
import { AgentContext } from "../agents/context";
import { TaskLogger } from "../logger";

export class TaskContext {
    agent: AgentContext<Agent>;
    logger: TaskLogger;
}

