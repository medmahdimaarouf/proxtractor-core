import { ModuleWithProviders, PrxModule } from "@proxtractor/common";
import { Routes } from "./interfaces/route.interface";
import { Inject } from "../injector";

export const ROUTES_PROVDER_VALUE = "router:routes";

@PrxModule({
  decalration: [],
  imports: [],
  exports: [],
})
export class RouterModule {
  constructor(@Inject(ROUTES_PROVDER_VALUE) router:Routes) {}
  /*
const
  */
  static register(routes: Routes): ModuleWithProviders {
    return {
      module: RouterModule,
      providers: [
        {
          provide: ROUTES_PROVDER_VALUE,
          useValue: routes,
        },
      ],
    };
    
  }
}
