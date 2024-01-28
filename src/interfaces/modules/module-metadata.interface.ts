import { Type } from "../../injector/facade/type";
import { DynamicModule } from "./dynamic-module.interface";
import { Provider } from "../../injector/provider";

/**
 * Interface defining the property object that describes the module.
 *
 * @see [Modules](https://docs.nestjs.com/modules)
 *
 * @publicApi
 */

export interface ModuleMetaData {
  decalration?: Type<any>[];
  imports?: Array<
    Type<any> | DynamicModule | Promise<DynamicModule> // ?->| ForwardReference<any>
  >;
  providers?: Provider[];
  exports?: Array<DynamicModule | Promise<DynamicModule> | string | symbol | Provider | Function>;
}
