import { Type } from "../type.interface";
import { ModuleMetaData } from "./module-metadata.interface";
import { Provider } from "./provider.interface";

export interface DynamicModule extends ModuleMetaData{
  module?: Type<any>;
}
