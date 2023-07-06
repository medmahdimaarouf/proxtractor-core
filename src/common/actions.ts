//LOG ACTION.
// IF ELSE ACTIONS.
// ITERAROS ACTIONS .

import { Action, ActionContext, ActionObservable, PrxAction } from "../action";
import { Agent } from "../agents";
import { Option } from "..";

@PrxAction({
    selector: 'start'
})
export class StartAction extends Action<Agent>{
    start(context: ActionContext<Agent>): ActionObservable<ActionContext<Agent>> {
        return new ActionObservable(async subscriber => {
            await subscriber.next(context);
        })
    }
}
@PrxAction({
    selector: 'delay'
})
export class DelayAction extends Action<Agent>{
    @Option({ name: 'amount' })
    amount: number = 1000;
    start(context: ActionContext<Agent>): ActionObservable<ActionContext<Agent>> {
        return new ActionObservable(async subscriber => {
            setTimeout(async () => {
                await subscriber.next(context);
                subscriber.complete(context);
            }, this.amount);
        })
    }
}

@PrxAction({
    selector: 'for'
})
export class ForAction extends Action<Agent>{
    @Option({ name: 'of' })
    of!: Iterable<any>;
    @Option({ name: 'let' })
    let: string;
    start(context: ActionContext<Agent>): ActionObservable<ActionContext<Agent>> {
        return new ActionObservable(async subscriber => {
            for (let item of this.of || []) {
                context.data.set(this.let, item);
                await subscriber.next(context);
            }
            subscriber.complete(context)
        })
    }
}