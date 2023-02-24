import { Subject } from "rxjs";
interface ILog {
    message: string,
    type: 'error' | 'log' | 'debug';
}

export abstract class AbstractLogger {
    abstract error(...args: []): void;

    abstract log(...args: []): void;

    abstract debug(...args: []): void;
}

class ServerLogger extends AbstractLogger {
    private static readonly eventEmiter: Subject<ILog> = new Subject();

    constructor() {
        super()
    }

    error(...args: []): void {
        ServerLogger.eventEmiter.next({ type: 'error', message: args.join(' ') })
    }

    log(...args: []): void {
        ServerLogger.eventEmiter.next({ type: 'log', message: args.join(' ') })
    }

    debug(...args: []): void {
        ServerLogger.eventEmiter.next({ type: 'debug', message: args.join(' ') })
    }
}

class SystemLogger extends AbstractLogger {

    constructor() {
        super()
    }

    error(...args: []): void {
        console.error(args)
    }

    log(...args: []): void {
        console.log(args)
    }

    debug(...args: []): void {
        console.debug(args)
    }
}

export class Logger extends ServerLogger {

}

