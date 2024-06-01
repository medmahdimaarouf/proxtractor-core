import { PrxContainer } from "src/injector/container";
import { SerializedGraph } from "./serialized-graph";
import { ModuleContainer } from "src/injector/module_container";

export class GraphInspector {
    private graph:SerializedGraph = new SerializedGraph();
    constructor(private container:ModuleContainer){
        this.container
    }
}


