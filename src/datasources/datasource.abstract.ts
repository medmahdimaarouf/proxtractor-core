import { IDataSchemaNode } from "../data";

export abstract class AbstractDataSource {
    abstract save(documentName: string, data: IDataSchemaNode): Promise<any>;
    abstract loadDocuments(): Promise<Array<string>>;
    abstract loadData(documentName: string): Promise<IDataSchemaNode>;
}