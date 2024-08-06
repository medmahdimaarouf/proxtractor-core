import { Logger, PrxInjectable } from "@proxtractor/common";
import { Subject } from "rxjs";

interface IServerLog {
  message: string;
  type: "error" | "log" | "debug" | "warrning";
}

@PrxInjectable()
export class ServerLogger extends Logger {
  private static readonly eventEmiter: Subject<IServerLog> = new Subject();

  constructor() {
    super();
  }
  success(message: any, ...args: []): void {
    ServerLogger.eventEmiter.next({ type: "error", message: [message, ...args].join(" ") });
  }

  error(message: any, ...args: []): void {
    ServerLogger.eventEmiter.next({ type: "error", message: [args].join(" ") });
  }

  info(message: any, ...args: []): void {
    ServerLogger.eventEmiter.next({ type: "log", message: [message, ...args].join(" ") });
  }

  debug(message: any, ...args: []): void {
    ServerLogger.eventEmiter.next({ type: "debug", message: [message, ...args].join(" ") });
  }

  warrning(message: any, ...args: []): void {
    ServerLogger.eventEmiter.next({ type: "warrning", message: [message, ...args].join(" ") });
  }
}
