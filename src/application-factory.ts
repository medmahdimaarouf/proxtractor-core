import { PrxContainer } from "./injector/container";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";
import { PrxApplication } from "./prx_application";

export class PrxApplicationFactory {
  public static async create(container: PrxContainer, options?: PrxApplicationOptions): Promise<PrxApplication> {
    return new PrxApplication(container, options);
  }
}
