import { ModuleMetaData, ModuleRoute, TaskRoute } from "@proxtractor/common";
import { Module } from "../injector";
import { PrxContainer } from "../injector/container";
import { Route } from "./route";
import { ClassDependencyContainer } from "../injector/instance-wrapper";
import { Router } from "./router";

export class RoutesResolver {
  readonly routesRegisterCache: Map<string, Route> = new Map();

  constructor(private container: PrxContainer) { }

  resolveRoutes(): void {
    const rootModule: Module = this.container.getRootModule();
    const route: Route | undefined = this.resolveModuleRoute(rootModule);
    if (route) this.container.router = new Router(route);
  }

  resolveTaskRoute(route: Route, taskRoute: TaskRoute) {
    const targetTask: ClassDependencyContainer | undefined = route.module.tasks.get(taskRoute.task)
    if (targetTask)
      route.addTask(taskRoute.path, targetTask);
    else throw new Error(`Could not find routed task ${taskRoute.task.name} in module ${route.module.name}`);
  }

  resolveModuleRoute(module: Module, parent?: Route): Route | undefined {
    const routeMetaData: ModuleRoute | undefined = (module.metadata as ModuleMetaData).route;

    let moduleRoute: Route | undefined = this.getRegistredModuleRoute(module);

    if (moduleRoute) return moduleRoute;

    if (routeMetaData) {
      moduleRoute = this.registerRoute(routeMetaData, module, parent);
      for (const route of routeMetaData.tasks || []) {
        this.resolveTaskRoute(moduleRoute, route);
      }
    }

    const children: Array<Route> = new Array<Route>();

    for (const _import of module.imports.values()) {
      const childRoute: Route | undefined = this.resolveModuleRoute(_import, moduleRoute || parent);
      if (childRoute) children.push(childRoute);
    }

    return moduleRoute;
  }

  registerRoute(route: ModuleRoute, module: Module, parent?: Route): Route {
    if (this.routesRegisterCache.has(module.id)) return this.routesRegisterCache.get(module.id)!;
    else {
      const moduleRoute: Route = new Route(module, parent);
      if (parent) parent.addChild(route.path, moduleRoute);
      this.routesRegisterCache.set(module.id, moduleRoute);
      return moduleRoute;
    }
  }

  hasRegistredModuleRoute(module: Module): boolean { return this.routesRegisterCache.has(module.id); }

  getRegistredModuleRoute(module: Module): Route | undefined { return this.routesRegisterCache.get(module.id); }
}
