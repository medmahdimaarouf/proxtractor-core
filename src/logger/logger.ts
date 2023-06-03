import { Subject } from "rxjs";

export abstract class Logger {

    abstract warrning(message: any, ...args: []):void;

    abstract error(message: any, ...args: []): void;

    abstract info(message: any, ...args: []): void;

    abstract debug(message: any, ...args: []): void;

    abstract success(message: any, ...args: []): void;

}