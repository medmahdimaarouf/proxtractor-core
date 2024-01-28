import { Node } from './interfaces/node.interface';

export class SerializedGraph {
    private readonly nodes = new Map<string, Node>();
}