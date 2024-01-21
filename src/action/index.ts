import { IDataSchemaNode } from '../pipe';
import { ActionObservable } from './action-observable';
import { ActionContext } from './context';
import { Option } from '../decorators';

export abstract class Action {
  [key: string]: any;
  @Option({ name: 'label', required: true })
  protected label: string = '';
  @Option({ name: 'important', required: true })
  protected required: boolean = true;
  abstract start(context: ActionContext): ActionObservable<ActionContext>;
}

export abstract class DataAction<S extends IDataSchemaNode> extends Action {
  @Option({ name: 'label', required: true })
  protected label: string = '';
  @Option({ name: 'important', required: true })
  protected required: boolean = true;
  protected data: S;

  setData(data: S): void {
    this.data = data;
  }
  getData(): S {
    return this.data;
  }

  public abstract accumulate(data: IDataSchemaNode, argKey?: string): void;
}

export interface OnBeforeStart {
  onBeforeStart(): void;
}

export interface OnAfterStart {
  onAfterStart(): void;
}

export { ActionContext };
export { ActionObservable };
