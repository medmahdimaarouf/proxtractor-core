import { AccumulatorMetaData } from "./accumulator-metadata.interface";

export interface PipeMetaData {
  selector: string;
  accumulators: AccumulatorMetaData[];
}
