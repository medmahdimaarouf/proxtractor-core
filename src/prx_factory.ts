import { DependenciesScanner } from "./scanner";
import { PrxContainer } from "./injector/container";
import { ProxyRouterNode } from "./adapters/interfaces";
import { MetaDataScanner } from "./metadata-scanner";

export class PrxFactoryStatic {
  create(module: any) {
    let container: PrxContainer = new PrxContainer();
    let metaDataScanner: MetaDataScanner = new MetaDataScanner();
    let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container, metaDataScanner);

    try {
      dependenciesScanner.scan(module);
    } catch (e) {
      console.error(e);
      process.exit(0);
    }
  }

  initialize() {}

  private resolveHttpRoutes(container: PrxContainer): ProxyRouterNode {
    const rootModuleRef = container.modules.values().next();
    return null as any;
  }

  private createHttpProxy() {}
}

export const Proxtractor = new PrxFactoryStatic();
