import { Container } from "./container";

export class Injector {
  private static _root: Injector;
  private container: Container;
  public static get root(): Injector {
    if (!Injector._root) Injector._root = new Injector(Container.root);
    return Injector._root;
  }
  constructor(container?: Container) {
    if (!Injector._root) Injector._root = new Injector(Container.root);
    this.container = container || new Container();
  }
  register(token: any, dependency: any) {
    this.container.set(token, dependency);
  }
  resolve<T>(token: any): T {
    let target = this.container.get(token);
    if (!target) throw Error(`There in no provider for ${token}`);
    const paramtypes = Reflect.getMetadata("design:paramtypes", target) || [];
    const injections = paramtypes.map((param: any) => this.resolve<any>(param));
    return new target(...injections);
  }
}
