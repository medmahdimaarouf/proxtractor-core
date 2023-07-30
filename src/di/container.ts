export class Container extends Map<string | Function, Function> {
  static root: Container;
  parent: Container;
  childs: Array<Container> = new Array();

  constructor() {
    super();
    if (!Container.root) Container.root = new Container();
  }

  register(token: string, dependency: any): void {
    this.set(token, dependency);
  }

  createChildContainer(): Container {
    let container = new Container();
    this.childs.push(container);
    return container;
  }
}
