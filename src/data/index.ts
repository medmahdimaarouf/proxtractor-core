import { Data } from "./data-pipe";
import { DataPipe } from "./decorators";

export abstract class AbstractDataPipe {
    data: any;
    constructor(data: any) {
        this.data = data;
    }

    public abstract accumulate(data: any): Data;
}

@DataPipe({ name: 'base' })
export class BaseDataPipe extends AbstractDataPipe {
    public accumulate(data: any): Data {
        return this.data;
    }
}