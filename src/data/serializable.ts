import { BooleanDataSchemaNode, DataSchemaTextNode, IDataSchemaNode, MapDataSchemaNode, NumberDataSchemaNode, SetDataSchemaNode } from ".";

export function serializeData(node: IDataSchemaNode): Object {
    let serializedValue: any;
    if (node instanceof MapDataSchemaNode) {
        serializedValue = new Object();
        for (let [key, value] of (node as MapDataSchemaNode).value || new Map()) serializedValue[key] = serializeData(value);
    }
    else if (node instanceof SetDataSchemaNode) {
        serializedValue = new Array();
        for (let value of (node as SetDataSchemaNode).value || new Map())
            serializedValue.push(serializeData(value))
    } else if (node instanceof NumberDataSchemaNode || node instanceof BooleanDataSchemaNode || node instanceof DataSchemaTextNode) {
        return node.value
    } else throw new Error('Enable to servialize value of ' + node.constructor.name)
    return serializedValue;
}