import { Module } from "../injector/module";

export class WorkerFactory {
  constructor(private module: Module) {}

  public static bind(module: Module): WorkerFactory {
    return new WorkerFactory(module);
  }
  
}
