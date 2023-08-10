import { Container } from './container';
import { Injector } from './injector';

export class Dependency<T> {
  _multi: boolean = false;
  _container: Container;
}
export class ClassDependency<T> {
  ctr: Function;
  dependencies: Array<Function>;
  _instance?: T;
  _multi: boolean = false;
  _container: Container;
  get instance(): T {
    if (this._multi) return new Injector(this.dependencies as any).resolve(this.ctr);
    else if (this._instance) return this._instance;
    else {
      this._instance = new Injector(this.dependencies as any).resolve(this.ctr);
      return this._instance;
    }
  }
}
