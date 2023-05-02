import * as mongoose from "mongoose";

import { Mongoose } from "mongoose";
import { DataModel } from "../../compiler/server/models/data.model";
import { IDataSchemaNode } from "../data";
import { AbstractDataSource } from "./datasource.abstract";

export class MongoDataSource extends AbstractDataSource {
    private db: Mongoose;
    constructor(mongoose: Mongoose) {
        super();
        this.db = mongoose;
    }
    save(documentName: string, data: IDataSchemaNode): Promise<any> {
        return new Promise((resolve, reject) => {
            let modal = new DataModel(data as any);
            modal.save().then(d => resolve(d), error => reject(error));
        });
    }

    loadDocuments(): Promise<Array<string>> {
        return new Promise((resolve, reject) => { })
    }

    loadData(documentName: string): Promise<IDataSchemaNode> {
        return new Promise((resolve, reject) => { })
    }

    static getInstance(uri: string): Promise<MongoDataSource> {
        return new Promise((resolve, reject) => {
            mongoose.set('useNewUrlParser', true);
            mongoose.set('useFindAndModify', false);
            mongoose.set('useCreateIndex', true);
            //mongoose.Promise = global.Promise
            //return await mongoose.connect(ConfigurerService.getInstance().getConfig(ConfigKey.DATABASE).URI, ConfigurerService.getInstance().getConfig(ConfigKey.DATABASE).OPTIONS);
            return mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true }).then(
                db => resolve(new MongoDataSource(db))
            ).catch(e => reject(e));
        })
    }
}

export * from "./datasource.abstract";