import * as http from "http";
import { PrxContainer } from "../injector";



export abstract class HttpAdapter {
    protected httpServer: http.Server;
    constructor(protected container: PrxContainer) { }
    stop(): void {
        this.httpServer.close();
    }

    listen(port: number, callbac?: () => void) {
        this.httpServer.listen(port, callbac);
    }
}