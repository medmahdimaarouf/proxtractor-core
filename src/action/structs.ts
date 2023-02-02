import { IAgentContext } from "../agents";
import { ActionContext } from "./context";

export interface LoopStruct {
    do(context: ActionContext<IAgentContext>): Promise<ActionContext<IAgentContext>>;
    contine(context: ActionContext<IAgentContext>): Promise<ActionContext<IAgentContext>>
    finish(context: ActionContext<IAgentContext>): Promise<ActionContext<IAgentContext>>
    break(context: ActionContext<IAgentContext>): Promise<ActionContext<IAgentContext>>
}

export interface LoopStruct {
    if(context: ActionContext<IAgentContext>): Promise<ActionContext<IAgentContext>>;
    else(context: ActionContext<IAgentContext>): Promise<ActionContext<IAgentContext>>
}