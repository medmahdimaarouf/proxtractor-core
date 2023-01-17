import { IAgentContext } from "src/agents";
import { TaskContext } from "./context";

export interface LoopStruct {
    do(context: TaskContext<IAgentContext>): Promise<TaskContext<IAgentContext>>;
    contine(context: TaskContext<IAgentContext>): Promise<TaskContext<IAgentContext>>
    finish(context: TaskContext<IAgentContext>): Promise<TaskContext<IAgentContext>>
    break(context: TaskContext<IAgentContext>): Promise<TaskContext<IAgentContext>>
}

export interface LoopStruct {
    if(context: TaskContext<IAgentContext>): Promise<TaskContext<IAgentContext>>;
    else(context: TaskContext<IAgentContext>): Promise<TaskContext<IAgentContext>>
}