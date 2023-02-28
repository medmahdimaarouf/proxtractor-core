import { BaseDataPipe, IDataSchemaNode, MapDataSchemaNode, SetDataSchemaNode } from "../data";
import { PrxDataPipe } from "../data/decorators";

@PrxDataPipe({
    selector: 'array-pipe'
})
export class ArrayDataPipe extends BaseDataPipe<SetDataSchemaNode>{
    public accumulate(data: IDataSchemaNode, argKey?: string): void {
        this.data.value.push(data);
    }
}

@PrxDataPipe({
    selector: 'map-pipe'
})
export class MapDataPipe extends BaseDataPipe<MapDataSchemaNode>{
    public accumulate(data: IDataSchemaNode, argKey?: string): void {
        if (argKey) this.data.value.set(argKey, data);
    }
}