import { Module } from "../module";
import { ArrayDataPipe, MapDataPipe } from "./pipes";

@Module({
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
export class CommonModule { }
export * from "./pipes";