import { DependencyNode } from "src/inspector/interfaces/node.interface";
import { InjectionToken } from "./injection_token";
import { Module } from "./module";
import { Provider } from "./provider";

export class PrxContainer{
    private readonly _nodes:Map<string,DependencyNode> = new Map();
    private _modules:Map<InjectionToken,Module> = new Map();


    addModule(module){
        
    }
}