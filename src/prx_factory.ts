import { PrxServer } from "./server/index";
import { DependenciesScanner } from "./dependencies_scanner";
import { PrxContainer } from "./injector/container";
import { ProxyRouterNode } from "./adapters/interfaces";
import { MetaDataScanner } from "./metadata-scanner";
import { PrxApplication } from "./prx_application";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";
import { ExceptionsZone } from "./errors/exceptions-zone";

export class PrxFactoryStatic {
  bootstrap(module: any, options?: PrxApplicationOptions): Promise<PrxApplication> {
    return new Promise((resolve, reject) => {
      let container: PrxContainer = new PrxContainer();
      let metaDataScanner: MetaDataScanner = new MetaDataScanner();
      let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container, metaDataScanner);

      ExceptionsZone.asyncRun(
        async () => {
          await dependenciesScanner.scanModules(module);
          console.log(Array.from(container.modules.values()));
          const app = PrxApplication.createInstance();
          const server: PrxServer = new PrxServer();
          server.init(app);
          server.listen(options?.port, () => {
            console.log(`Proxtractor server is running on ${options?.port || 9200} , please visit http://localhost:${options?.port || 9200} to open dashboard`);
          });
          resolve(app);
        },
        (err) => console.log(err),
        true
      );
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
