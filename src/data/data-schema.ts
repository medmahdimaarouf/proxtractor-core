export interface IDataSchemaNode {

}

export abstract class DataSchemaNode<T> implements IDataSchemaNode {
    value: T;
    constructor(value: T) { this.value = value; }
}

export class DataSchemaTextNode extends DataSchemaNode<String>{
    value: String;
}

export class NumberDataSchemaNode extends DataSchemaNode<Number>{
    value: Number;
}

export class BooleanDataSchemaNode extends DataSchemaNode<Boolean>{
    value: Boolean;
}

export class SetDataSchemaNode extends DataSchemaNode<Array<IDataSchemaNode>>{
    value: IDataSchemaNode[];
}

export class MapDataSchemaNode extends DataSchemaNode<Map<string, IDataSchemaNode>>{
    value: Map<string, IDataSchemaNode>;
}


