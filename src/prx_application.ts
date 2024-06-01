import { Server } from "http";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";

export class PrxApplication {
  constructor(options?:PrxApplicationOptions) {}
  public static createInstance(): PrxApplication {
    return new PrxApplication();
  }

  
}
