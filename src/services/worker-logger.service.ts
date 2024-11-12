import { filter, Observable, Subject, tap } from "rxjs";
import { ConsoleLogger } from "./console-logger.service";
import { PrxInjectable } from "@proxtractor/common";

interface WorkerLogRecord {
    message: string;
    level: "error" | "log" | "debug" | "verbose" | "fatal" | "warning";
}

export class LogBuffer<T> extends Subject<T> {
    private readonly logs: Set<T> = new Set<T>();
    constructor() {
        super();
    }

    push(record: T): void {
        this.logs.add(record);
        this.next(record);
    }

    tap(buffer: LogBuffer<T>): LogBuffer<T> {
        this.pipe(tap(l => buffer.push(l)));
        return buffer;
    }

    flush(): void {
        this.logs.clear();
    }

    size(): number {
        return this.logs.size;
    }
}

@PrxInjectable()
export class WorkerLoggerService extends ConsoleLogger {
    private readonly buffer: LogBuffer<WorkerLogRecord> = new LogBuffer();

    constructor() {
        super();
    }

    getBuffer(): LogBuffer<WorkerLogRecord> {
        return this.buffer;
    }

    log(message: any, context?: string): void;
    log(message: any, ...optionalParams: [...any, string?]): void;
    log(message: any, ...optionalParams: any[]) {
        super.log(message, ...optionalParams);
        this.buffer.push({ level: "log", message: [message, ...optionalParams].join(" ") });
    }

    error(message: any, stackOrContext?: string): void;
    error(message: any, stack?: string, context?: string): void;
    error(message: any, ...optionalParams: [...any, string?, string?]): void;
    error(message: any, ...optionalParams: any[]) {
        super.error(message, ...optionalParams);
        this.buffer.push({ level: "error", message: [optionalParams].join(" ") });
    }

    warn(message: any, context?: string): void;
    warn(message: any, ...optionalParams: [...any, string?]): void;
    warn(message: any, ...optionalParams: any[]) {
        super.warn(message, ...optionalParams);
        this.buffer.push({ level: "warning", message: [optionalParams].join(" ") });
    }

    debug(message: any, context?: string): void;
    debug(message: any, ...optionalParams: [...any, string?]): void;
    debug(message: any, ...optionalParams: any[]) {
        super.debug(message, ...optionalParams);
        this.buffer.push({ level: "debug", message: [message, ...optionalParams].join(" ") });
    }


    verbose(message: any, context?: string): void;
    verbose(message: any, ...optionalParams: [...any, string?]): void;
    verbose(message: any, ...optionalParams: any[]) {
        super.verbose(message, ...optionalParams);
        this.buffer.push({ level: "verbose", message: [optionalParams].join(" ") });
    }
    fatal(message: any, context?: string): void;
    fatal(message: any, ...optionalParams: [...any, string?]): void;
    override fatal(message: any, ...optionalParams: any[]) {
        super.fatal(message, ...optionalParams);
        this.buffer.push({ level: "fatal", message: [optionalParams].join(" ") });
    }
}