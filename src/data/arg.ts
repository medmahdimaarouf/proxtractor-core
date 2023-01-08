export abstract class AbstractDataPipeArg<T> {
    private _value: T;
    constructor(value: string) {
        this._value = this.parse(value);
    }
    public get value(): T {
        return this._value;
    }

    abstract parse(value: string): T;
}

export class DataPipeArgParseException extends Error {
    constructor(value: any, expectedType: string, message?: string) {
        super(message || 'Can not parse ' + String(value) + ' to ' + expectedType);
    }
}
export class NumberDataPipeArg extends AbstractDataPipeArg<number>{
    parse(value: string): number {
        if (isNaN(value as any)) throw new DataPipeArgParseException(value, 'Number');
        else return Number(value);
    }

}

export class StringDataPipeArg extends AbstractDataPipeArg<string>{
    parse(value: string): string {
        return value;
    }

}

export class BooleanDataPipeArg extends AbstractDataPipeArg<boolean>{
    parse(value: string): boolean {
        if (value.toUpperCase() != 'YES' && value.toUpperCase() != 'NO') throw new DataPipeArgParseException(value, 'YES/NO');
        else return value.toUpperCase() == 'YES';
    }

}
