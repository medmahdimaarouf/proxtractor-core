export abstract class DataSourceAdapter<T> {
  public abstract connect();
  public abstract getSchema(name:string);
  public abstract save(name:string,data:any):void;
  public abstract get(name:string):void;
}
