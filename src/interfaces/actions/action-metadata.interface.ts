import { Provider } from "../../injector";
import { ActionOptionMetaData } from "./option-metadata.interface";

export interface ActionMetaData {
  selector: string;
  options: ActionOptionMetaData[];
  providers: Provider[];
}
