import { DependenciesScanner } from "./dependencies_scanner";
import { PrxContainer } from "./injector/container";


export class PrxFactoryStatic {
  create(module: any) {
    let container: PrxContainer = new PrxContainer();
    let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container);

    try {
        dependenciesScanner.scan(module);
        
    } catch (e) {
      console.error(e);
      process.exit(0);
    }
  }

  initialize() {}
}

export const Proxtractor = new PrxFactoryStatic();
