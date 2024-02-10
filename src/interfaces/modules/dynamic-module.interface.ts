import { Type } from "../type.interface";
import { ModuleMetaData } from "./module-metadata.interface";
import { Provider } from "./provider.interface";

export interface DynamicModule{
  module: Type<any>;
  providers?:Array<Provider>
}
