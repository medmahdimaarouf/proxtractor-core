import { InjectionToken } from "./injection_token";
import { Provider } from "./provider";

export class PrxContainer{
    private _providers: Map<InjectionToken, Provider> = new Map();
    private _actions: Map<InjectionToken, any> = new Map();
    private _pipes: Map<InjectionToken, any> = new Map();
    private _tasks: Map<InjectionToken, any> = new Map();
    private _modules:Map<InjectionToken,any> = new Map();
}