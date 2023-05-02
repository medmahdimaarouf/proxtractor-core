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
        MapDataPipe
    ]
})
export class CommonModule extends Module {
    private static instance: CommonModule;
    private constructor() {
        super()
    }
    forChild = (config?: any): Module => {
        return new CommonModule();
    }
    forRoot = (config?: any): Module => {
        return new CommonModule();
    }
}

export * from "./pipes";