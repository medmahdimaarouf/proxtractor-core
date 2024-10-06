import { DependenciesScanner } from "./dependencies_scanner";
import { ExceptionsZone } from "./errors/exceptions-zone";
import { PrxContainer } from "./injector/container";
import { PrxApplicationOptions } from "./interfaces/prx-application-options.interface";
import { PrxApplication } from "./prx-application";
import { RoutesResolver } from "./router";
import { ConsoleLogger, LoggerService } from "./services";

export abstract class PrxApplicationFactory {
  public logger: LoggerService;
  abstract bootstrap(module: any, options?: PrxApplicationOptions): Promise<PrxApplication>;

  public async initialize(module: any, options?: PrxApplicationOptions): Promise<PrxContainer> {
    return new Promise(async (resolve, reject) => {
      this.logger = options?.logger || new ConsoleLogger();
      let container: PrxContainer = new PrxContainer();
      let dependenciesScanner: DependenciesScanner = new DependenciesScanner(container);
      let routesResolver: RoutesResolver = new RoutesResolver(container);

      this.logger.log(`Initializing ...`);
      await ExceptionsZone.asyncRun(
        async () => {
          this.logger.log(`Scaninng ...`);
          await dependenciesScanner.scan(module);
          await container.createInstances();
          this.logger.log(`Modules initializing...`);
          await container.initializeModules();
          this.logger.log(`Building tasks ...`);
          await container.buildTemplates();
          this.logger.log(`Resolving routes ...`);
          await routesResolver.resolveRoutes();
          resolve(container);
        },
        (err) => this.logger.error(err),
        false
      );
    });
  }

}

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
