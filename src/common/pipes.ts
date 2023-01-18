import { BaseDataPipe } from "../data";
import { Data, DataNode } from "../data/data-pipe";
import { DataPipe } from "../data/decorators";

@DataPipe({
    name: 'Array'
})
export class ArrayDataPipe extends BaseDataPipe<Array<DataNode>>{
    public accumulate(data: DataNode): void {
        this.data.push(data);
    }
}

@DataPipe({
    name: 'Map'
})
export class MapDataPipe extends BaseDataPipe<Map<string, DataNode>>{
    public accumulate(data: Data, argKey?: string): void {
        if (argKey) this.data.set(argKey, data as DataNode);
    }
}