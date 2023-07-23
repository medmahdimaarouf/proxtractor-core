import { PrxModule, Module } from "../module";
import { DelayAction, ForAction } from "./actions";
import { ArrayDataPipe, MapDataPipe } from "./pipes";

@PrxModule({
    decalration: [
        DelayAction,
        ForAction,
        ArrayDataPipe,
        MapDataPipe
    ],
    imports: [],
    exports: [
        DelayAction,
        ForAction,
        ArrayDataPipe,
        MapDataPipe,
    ]
})
export class CommonModule {
   
}

export * from "./pipes";