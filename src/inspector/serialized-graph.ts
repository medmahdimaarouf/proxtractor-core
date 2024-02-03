import { DependencyNode } from "./interfaces/node.interface";

export type SerializedGraphStatus = "partial" | "complete";

export interface SerializedGraphMetaData {}

export class SerializedGraph {
  private readonly nodes = new Map<string, DependencyNode>();
  status: SerializedGraphStatus;

  addModule(module:any):void{
    
  }
}
