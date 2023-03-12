import { IActionContext } from "./context";

enum EActionObservableStatus {
    PENDING,
    WORKING,
    SLEEPING,
    CANCELED,
    COMPLETED
}

export class ActionObservableSubscriber<C extends IActionContext>{
    private observable: ActionObservable<C>;
    private nextCallBack: (result: C) => void;
    private errorCallBack?: (error: any) => void;
    private completedCallback?: () => void;
    constructor(callabacks: {
        nextCallBack: (result: C) => void,
        errorCallBack?: (error: any) => void,
        completedCallback?: () => void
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

    public complete(): void {
        if (this.completedCallback) return this.completedCallback();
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
    async subscribe(next: (result: C) => void, error?: (error: any) => void, completed?: () => void, isAsync: boolean = false) {
        this.subscriber = new ActionObservableSubscriber<C>({ nextCallBack: next, errorCallBack: error, completedCallback: completed });
        if (isAsync) {
            await this._subscribtion(this.subscriber);
        } else this._subscribtion(this.subscriber);
    }

}

