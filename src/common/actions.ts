//LOG ACTION.
// IF ELSE ACTIONS.
// ITERAROS ACTIONS .

import { Action, ActionContext, ActionObservable, PrxAction } from "../action";
import { Agent } from "../agents";
import { Option } from "..";

@PrxAction({
    selector: 'delay'
})
export class DelayAction {
    @Option({ name: 'amount' })
    amount: number = 1000;
    start(context: ActionContext): ActionObservable<ActionContext> {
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
export class ForAction {
    @Option({ name: 'of' })
    of!: Iterable<any>;
    @Option({ name: 'let' })
    let: string;
    start(context: ActionContext): ActionObservable<ActionContext> {
        return new ActionObservable(async subscriber => {
            for (let item of this.of || []) {
                context.data.set(this.let, item);
                await subscriber.next(context);
            }
            subscriber.complete(context)
        })
    }
}