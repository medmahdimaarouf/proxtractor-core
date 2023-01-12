export abstract class AgentException extends Error {
    kind: string;
    constructor(error: Error) {
        super()
        this.name = error.name;
        this.message = error.message;
        this.stack = error.stack;
    }
}


