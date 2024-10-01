import { ModuleMetaData, ModuleRoutes } from "@proxtractor/common";
import { Module } from "src/injector";
import { PrxContainer } from "../injector/container";
import { Router } from "./router";
import { ClassDependencyContainer } from "src/injector/instance-wrapper";

export class RoutesResolver {
  constructor(private container: PrxContainer) { }

  resolveRoutes(): void {
    const rootModule: Module = this.container.getRootModule();
    this.resolveModuleRoutes(rootModule, this.container.router);
  }

  resolveModuleRoutes(module: Module, router: Router): void {
    const moduleRoutes: ModuleRoutes | undefined = (module.metadata as ModuleMetaData).routes;

    if (moduleRoutes) {
      router = router.addChild(moduleRoutes.path.trim(), new Router());
      for (const route of moduleRoutes.routes) {
        const targetTask: ClassDependencyContainer | undefined = module.tasks.get(route.task)
        if (targetTask)
          router.addRequest(route.path, targetTask);
        else throw new Error(`Could not find routed task ${route.task.name} in module ${module.name}`);
      }
    }

    for (const _import of module.imports.values()) { this.resolveModuleRoutes(_import, router) }
  }

}
