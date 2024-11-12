import { ModuleMetaData, ModuleRouterMetaData, RouterTaskMetaData } from "@proxtractor/common";
import { Module } from "../injector";
import { PrxContainer } from "../injector/container";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Router } from "./router";

export class RoutesResolver {
  readonly routesRegisterCache: Map<string, Router> = new Map();

  constructor(private container: PrxContainer) { }

  resolveRoutes(): void {
    const rootModule: Module = this.container.getRootModule();
    this.container.router = this.resolveModuleRouter(rootModule) || new Router(rootModule, '/');
  }

  resolveTaskRoute(router: Router, routerTaskMetaData: RouterTaskMetaData): void {
    const targetTask: ClassDependencyContainer | undefined = router.module.tasks.get(routerTaskMetaData.task)
    if (targetTask)
      router.addTask(routerTaskMetaData.path, targetTask);
    else throw new Error(`Could not find routed task ${routerTaskMetaData.task.name} in module ${router.module.name}`);
  }

  resolveModuleRouter(module: Module, parent?: Router): Router | undefined {
    const routeMetaData: ModuleRouterMetaData | undefined = (module.metadata as ModuleMetaData).router;

    let moduleRouter: Router | undefined = this.getRegistredModuleRoute(module);

    if (moduleRouter) return moduleRouter;

    if (routeMetaData) {
      moduleRouter = new Router(module, routeMetaData.path, parent);
      for (const route of routeMetaData.tasks || []) {
        this.resolveTaskRoute(moduleRouter, route);
      }
    }

    moduleRouter = moduleRouter || new Router(module, parent?.path || '/', parent);

    const children: Array<Router> = new Array();

    for (const _import of module.imports.values()) {
      const childRouter: Router | undefined = this.resolveModuleRouter(_import, moduleRouter);
      if (childRouter) children.push(childRouter)
    }

    if (children.length) {
      children.forEach(c => moduleRouter!.addChild(c.path, c))
    }
    return routeMetaData || children.length ? moduleRouter : undefined;
  }

  registerRouter(routerMetaData: ModuleRouterMetaData, module: Module, parent?: Router): Router {
    if (this.routesRegisterCache.has(module.id)) return this.routesRegisterCache.get(module.id)!;
    else {
      const moduleRoute: Router = new Router(module, routerMetaData.path, parent);
      this.routesRegisterCache.set(module.id, moduleRoute);
      return moduleRoute;
    }
  }

  hasRegistredModuleRoute(module: Module): boolean { return this.routesRegisterCache.has(module.id); }

  getRegistredModuleRoute(module: Module): Router | undefined { return this.routesRegisterCache.get(module.id); }
}
