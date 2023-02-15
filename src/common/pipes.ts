import { BaseDataPipe, IDataSchemaNode, MapDataSchemaNode, SetDataSchemaNode } from "../data";
import { PrxDataPipe } from "../data/decorators";

@PrxDataPipe({
    name: 'Array'
})
export class ArrayDataPipe extends BaseDataPipe<SetDataSchemaNode>{
    public accumulate(data: IDataSchemaNode): void {
        this.data.value.push(data);
    }
}

@PrxDataPipe({
    name: 'Map'
})
export class MapDataPipe extends BaseDataPipe<MapDataSchemaNode>{
    public accumulate(data: IDataSchemaNode, argKey?: string): void {
        if (argKey) this.data.value.set(argKey, data);
    }
}