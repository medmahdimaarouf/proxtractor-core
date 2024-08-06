import { ProxyRouterNode } from "./adapters/interfaces";
import { DependenciesScanner } from "./dependencies_scanner";
import { ExceptionsZone } from "./errors/exceptions-zone";
import { PrxContainer } from "./injector/container";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";
import { MetaDataScanner } from "./metadata-scanner";
import { ModulesInitializer } from "./modules-initializer";
import { PrxApplication } from "./prx_application";
import { PrxServer } from "./server/index";
import { ConsoleLogger } from "./services";

export class PrxFactoryStatic {
  bootstrap(module: any, options?: PrxApplicationOptions): Promise<PrxApplication> {
    return new Promise(async (resolve, reject) => {
      const logger:ConsoleLogger = new ConsoleLogger();
      let container: PrxContainer = new PrxContainer();
      let metaDataScanner: MetaDataScanner = new MetaDataScanner();
      let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container, metaDataScanner);
      const modulesInitializer: ModulesInitializer = new ModulesInitializer(container);
      logger.log(`Initializing ...`);
      await ExceptionsZone.asyncRun(
        async () => {
          logger.log(`Scaninng ...`);
          await dependenciesScanner.scan(module);
          await container.createInstances();
          logger.log(`Modules initializing...`);
          await modulesInitializer.initialize();
          logger.log(`Building tasks ...`);
          this.buildTasks(container);
          //console.log(Array.from(container.modules.values()));
          const app = PrxApplication.createInstance(container);
          const server: PrxServer = new PrxServer();
          logger.log(`Proxtractor server initializing ...`);
          server.init(app);
          server.listen(options?.port, () => {
           logger.log(`Proxtractor server is running on ${options?.port || 9200} , please visit http://localhost:${options?.port || 9200} to open dashboard`);
            resolve(app);
          });
        },
        (err) => logger.error(err),
        true
      );
    });
  }

  buildTasks(container: PrxContainer):Promise<any> {
    return new Promise((resolve,reject)=>setTimeout(resolve,3000))
  }

  async initialize(module: any, options?: PrxApplicationOptions): Promise<PrxContainer> {
    let container: PrxContainer = new PrxContainer();
    let metaDataScanner: MetaDataScanner = new MetaDataScanner();
    let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container, metaDataScanner);
    const modulesInitializer: ModulesInitializer = new ModulesInitializer(container);

    await ExceptionsZone.asyncRun(
      async () => {
        await dependenciesScanner.scan(module);
        await container.createInstances();
        await modulesInitializer.initialize();
        //console.log(Array.from(container.modules.values()));
        const app = PrxApplication.createInstance(container);
        const server: PrxServer = new PrxServer();
        server.init(app);
        server.listen(options?.port, () => {
          console.log(`Proxtractor server is running on ${options?.port || 9200} , please visit http://localhost:${options?.port || 9200} to open dashboard`);
        });
      },
      (err) => console.error(err),
      true
    );
    return container;
  }

  private resolveHttpRoutes(container: PrxContainer): ProxyRouterNode {
    const rootModuleRef = container.modules.values().next();
    return null as any;
  }

  createEngines() {}

  private createHttpProxy() {}
}

export const Proxtractor = new PrxFactoryStatic();
/*

bootstrap(module: any, options?: PrxApplicationOptions): Promise<PrxApplication> {
    return new Promise(async (resolve, reject) => {
      const container: PrxContainer = await this.initialize(module, options);
      this.buildTasks(container);
      this.createEngines();
      return PrxApplicationFactory.create();
    });
  }

  */
