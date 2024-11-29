import { Observable, Subject } from "rxjs";

export class PrxThread<T> {
    private readonly onStop: Subject<void> = new Subject();;

    constructor(private promise: Promise<T>) { }

    start(): Observable<T> {
        return new Observable<T>((observer) => {
            Promise.race<T>([this.promise, new Promise((_, reject) => {
                this.onStop.subscribe(() => reject(new Error(`Thread Stopped`)))
            })]).then(r => observer.next(r)).catch(e => observer.error(e))
        });
    }

    stop(): void {
        this.onStop.next();
    }
}