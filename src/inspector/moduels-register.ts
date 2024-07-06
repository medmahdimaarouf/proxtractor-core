import { ModuleMetaData } from "@proxtractor/common";
import { Type } from "../injector/facade/type";
import { Module } from "../injector/module";
export class ModulesRegister extends Map<Type<any>, Module> {
  public registerModule(metadata: ModuleMetaData): { module: Module; isNew: boolean } {
    if (this.has(metadata.ctr)) return { module: this.get(metadata.ctr)!, isNew: false };
    else {
      const module: Module = new Module(metadata.ctr);
      this.set(metadata.ctr, module);
      return { module: module, isNew: true };
    }
  }

  public registerModuleWithProviders(metadata: ModuleMetaData): { module: Module; isNew: boolean } {
    if (this.has(metadata.ctr)) return { module: this.get(metadata.ctr)!, isNew: false };
    else {
      const module: Module = new Module(metadata.ctr);
      this.set(metadata.ctr, module);
      return { module: module, isNew: true };
    }
  }

  public getModuleById(id: string): Module | undefined {
    return this.toArray().find((m) => m.id == id);
  }

  public toArray(): Array<Module> {
    return Array.from(this.values());
  }
}
