import { DependenciesScanner } from "./scanner";
import { PrxContainer } from "./injector/container";
import { ProxyRouterNode } from "./adapters/interfaces";
import { MetaDataScanner } from "./metadata-scanner";
import { PrxApplication } from "./prx_application";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";

export class PrxFactoryStatic {
  bootstrap(module: any, options?: PrxApplicationOptions): Promise<PrxApplication> {
    return new Promise((resolve, reject) => {
      let container: PrxContainer = new PrxContainer();
      let metaDataScanner: MetaDataScanner = new MetaDataScanner();
      let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container, metaDataScanner);

      try {
        dependenciesScanner.scan(module);
      } catch (e) {
        console.error(e);
        process.exit(0);
      }
      resolve(new PrxApplication());
    });
  }

  initialize() {}

  private resolveHttpRoutes(container: PrxContainer): ProxyRouterNode {
    const rootModuleRef = container.modules.values().next();
    return null as any;
  }

  private createHttpProxy() {}
}

export const Proxtractor = new PrxFactoryStatic();
