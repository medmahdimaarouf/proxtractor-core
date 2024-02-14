import { Server } from "http";

export class PrxApplication{
    private httpServer:Server;

    public static createInstance():PrxApplication{
        return new PrxApplication()
    }

    listen(){
        this.httpServer.listen(80);
    }
}