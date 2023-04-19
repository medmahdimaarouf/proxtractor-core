import * as mongoose from "mongoose";

export class MongoService {
    private static instance: MongoService | null = null;
    private constructor() { }
    public static getInstance(): MongoService {
        if (!this.instance) this.instance = new MongoService();
        return this.instance;
    }

    async connect(): Promise<any> {
        mongoose.set('useNewUrlParser', true);
        mongoose.set('useFindAndModify', false);
        mongoose.set('useCreateIndex', true);
        //mongoose.Promise = global.Promise
        //return await mongoose.connect(ConfigurerService.getInstance().getConfig(ConfigKey.DATABASE).URI, ConfigurerService.getInstance().getConfig(ConfigKey.DATABASE).OPTIONS);
        return await mongoose.connect('', {});
    }
}
export default MongoService;