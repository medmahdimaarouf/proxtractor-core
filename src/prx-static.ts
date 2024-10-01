import { PrxApplicationFactory } from "./application-factory";
import { PrxApplicationOptions } from "./interfaces";
import { PrxApplication } from "./prx-application";

class PrxStaticFactory extends PrxApplicationFactory {
    bootstrap(module: any, options?: PrxApplicationOptions): Promise<PrxApplication> {
        return new Promise<PrxApplication>(async (resolve, reject) => {
            await this.initialize(module, options).then(container => {
                const application = PrxApplication.createInstance(container, options);
                resolve(application);
            }).catch(reject);
        });
    }
}

export const Proxtractor = new PrxStaticFactory()