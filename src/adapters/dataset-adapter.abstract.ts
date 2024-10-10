import { DataSet } from "@proxtractor/common";

export abstract class DataSetAdapter<D extends DataSet> {
  abstract getDataset(name: string): Promise<D | undefined>;
  abstract getDatasets(): Promise<Map<string, D>>;
  abstract createDataset(name: string): Promise<D>;
  abstract deleteDataset(name: string): Promise<boolean>;
}
