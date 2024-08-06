// Type-checking Functions
export function isString(value: any): value is string {
  return typeof value === "string";
}

export function isNumber(value: any): value is number {
  return !isNaN(value);
}

export function isBoolean(value: any): value is boolean {
  return typeof value === "boolean";
}

export function isUndefined(value: any): value is undefined {
  return typeof value === "undefined";
}

export function isObject(value: any): value is object {
  return typeof value === "object" && value !== null;
}

// Parsing Functions
export function parseString(value: any): string | undefined {
  return typeof value == "string" ? value : undefined;
}

export function parseNumber(value: any): number | undefined {
  return !isNaN(value) ? new Number(value).valueOf() : undefined;
}

export function parseBoolean(value: any): boolean | undefined {
  return value == "true" || value == "false" ? value == true : undefined;
}

export function parseUndefined(value: any): undefined | undefined {
  return isUndefined(value) ? value : undefined;
}

export function parseObject(value: any): object | undefined {
  return isObject(value) ? value : undefined;
}
