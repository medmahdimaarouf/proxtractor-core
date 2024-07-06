import { DependencyNode } from "./interfaces/node.interface";
import { ModulesRegister } from "./moduels-register";
import { DependeciesNodesRegister } from "./nodes-register";

export class DependenciesInspector {
  private readonly modules: ModulesRegister = new ModulesRegister();
  private readonly nodes: DependeciesNodesRegister = new DependeciesNodesRegister();
  constructor(){}

  
}
