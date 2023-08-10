import { Container } from './container';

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
  register(token: string | Function, dependency: Function) {
    this.container.set(token, dependency);
  }
  resolve<T>(token: any): T {
    let ctr = this.container.get(token);
    if (!ctr) throw Error(`There in no provider for ${token}`);
    if (typeof ctr === 'function') {
      const paramtypes = Reflect.getMetadata('design:paramtypes', ctr) || [];
      const injections = paramtypes.map((param: any) => this.resolve<any>(param));
      return new ctr.prototype(...injections);
    } else return ctr;
  }
}
