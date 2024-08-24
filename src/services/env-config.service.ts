import { PrxInjectable } from "@proxtractor/common";
import * as dotenv from "dotenv";

@PrxInjectable()
export class EnvConfigService {
  constructor(){
    dotenv.config();
  }
  get(key: string): string | undefined {
    return process.env[key];
  }
}
