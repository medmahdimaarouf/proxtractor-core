import { Server } from "http";
import { PrxContainer } from "src/injector/container";
import { PrxApplication } from "src/prx_application";

export class PrxServer {
  private httpServer: Server;
  constructor() {}

  init(application: PrxApplication) {
    this.httpServer = new Server();
  }

  listen(port?: number, callback?: () => void): void {
    this.httpServer.listen(port || 9200);
    if (callback) callback();
  }
  
}
