import { IActionContext } from "./context";

enum EActionObservableStatus {
    PENDING,
    WORKING,
    SLEEPING,
    CANCELED,
    COMPLETED
}

export class ActionObservableSubscriber<C extends IActionContext>{
    //private observable: ActionObservable<C>;
    private nextCallBack: (context: C) => void;
    private errorCallBack?: (error: any) => void;
    private completedCallback?: (context: C) => void;
    constructor(callabacks: {
        nextCallBack: (result: C) => void,
        errorCallBack?: (error: any) => void,
        completedCallback?: (context: C) => void
    }) {
        this.nextCallBack = callabacks.nextCallBack;
        this.errorCallBack = callabacks.errorCallBack;
        this.completedCallback = callabacks.completedCallback;
    }
    public next(result: C) {
        return this.nextCallBack(result);
    }

    public error(error: any) {
        if (this.errorCallBack) return this.errorCallBack(error);
    }

    public complete(context: C): void {
        if (this.completedCallback) return this.completedCallback(context);
    }
}

export class ActionObservable<C extends IActionContext>{
    private subscriber: ActionObservableSubscriber<C>;
    get status(): EActionObservableStatus {
        return this.subscriber != null ? EActionObservableStatus.WORKING : EActionObservableStatus.PENDING;
    }
    private _subscribtion: (subscriber: ActionObservableSubscriber<C>) => Promise<void>;
    constructor(subscriber: (subscriber: ActionObservableSubscriber<C>) => Promise<void>) {
        this._subscribtion = subscriber;
    }
    async subscribe(next: (context: C) => void, error?: (error: any) => void, completed?: (context: C) => void, isAsync?: boolean) {
        this.subscriber = new ActionObservableSubscriber<C>({ nextCallBack: next, errorCallBack: error, completedCallback: completed });
        if (isAsync) {
            await this._subscribtion(this.subscriber);
        } else this._subscribtion(this.subscriber);
    }

}

