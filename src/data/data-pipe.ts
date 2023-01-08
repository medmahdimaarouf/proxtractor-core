import { Accumulator, DataPipe } from "./decorators";

export enum EDataSchemaType {
    NUMBER,
    TEXT,
    URL,
    EMAIL,
    FILE
}

export class DataSchema {
    type!: EDataSchemaType;
    default: any;
    required: boolean = false;
}

declare type DataSetSchema = DataSchema | Array<DataSchema> | Map<string, DataSchema>;

export class DataNode {
    value: string;
    protected constructor(value: any) {
        this.value = String(value);
    }

}
export class TextDataNode extends DataNode {
    private constructor(value: string) {
        super(value);
    }


}

export class NumberDataNode {
    value: string;
    private constructor(value: any) {
        this.value = String(value);
    }
}


export declare type Data = DataNode | Array<DataNode> | Map<string, DataNode>;



