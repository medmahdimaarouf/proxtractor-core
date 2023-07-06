import { PrxModule, Module } from "../module";
import { DelayAction, ForAction, StartAction } from "./actions";
import { ArrayDataPipe, MapDataPipe } from "./pipes";

@PrxModule({
    decalration: [
        DelayAction,
        ForAction,
        StartAction,
        ArrayDataPipe,
        MapDataPipe
    ],
    imports: [],
    exports: [
        DelayAction,
        ForAction,
        ArrayDataPipe,
        MapDataPipe,
        StartAction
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