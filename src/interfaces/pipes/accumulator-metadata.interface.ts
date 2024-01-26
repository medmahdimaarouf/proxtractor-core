export interface AccumulatorMetaData {
  property: any;
  name?: string;
  required?: boolean;
  default?: any;
  options?: Array<{ type: Object; value: any }>;
}
