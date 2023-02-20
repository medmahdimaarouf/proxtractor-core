import { config } from "process";
import { PrxModule, Module } from "../module";
import { ArrayDataPipe, MapDataPipe } from "./pipes";

@PrxModule({
    extendedActions: [],
    decalration: [
        ArrayDataPipe,
        MapDataPipe
    ],
    imports: [],
    exports: [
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