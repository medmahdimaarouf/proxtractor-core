import { Server } from "http";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";
import { Engine } from "./engine";
import { PrxContainer } from "./injector/container";
import { PrxServer } from "./server";

export class PrxApplication {
  private readonly server: PrxServer;
  constructor(private container: PrxContainer, options?: PrxApplicationOptions) {}
  public static createInstance(container: PrxContainer, options?: PrxApplicationOptions): PrxApplication {
    return new PrxApplication(container, options);
  }

  get engine(): Engine {
    return new Engine(this.container.getRootModule());
  }
}
