import { Option } from "../decorators";
import { TaskContext } from "./context";


export abstract class BaseTask {
    @Option({ name: 'label', required: true })
    label: string;
    @Option({ name: 'important', required: true })
    required: boolean = true;
    constructor() {

    }
    abstract run(context: TaskContext): Promise<TaskContext>;
}


export { TaskContext }





