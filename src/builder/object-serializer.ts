import { Type } from "@proxtractor/common";
import { parseBoolean, parseNumber, parseString } from "../utils";

class Serializable {
  serialize(value: string): any {
    return JSON.parse(value);
  }
}

export class ObjectSerializer {
  static serialize(value: string, type: Type<any>): any {
    let serializedValue: any;
    switch (type.name) {
      case "Number":
        serializedValue = parseNumber(value);
        break;
      case "Boolean":
        serializedValue = parseBoolean(value);
        break;
      case "String":
        serializedValue = parseString(value);
        break;
      case "Object": {
        serializedValue = JSON.parse(value);
        break;
      }
      default:
        serializedValue = new type(value);
    }
    if (serializedValue == undefined) throw new Error(`Enable to serialize string value ${value} to ${type.name}`);
    return serializedValue;
  }
  /*
  static serialize<T>(value: string): T {
    let parsedValue: any;

    // Attempt to parse the value as JSON
    try {
      parsedValue = JSON.parse(value);
    } catch {
      parsedValue = value;
    }

    if (typeof parsedValue === "number" && (undefined as any as T) === (0 as T)) {
      return parsedValue as T;
    }

    if (typeof parsedValue === "string" && (undefined as any as T) === ("" as T)) {
      return parsedValue as T;
    }

    if (typeof parsedValue === "boolean" && (undefined as any as T) === (true as T)) {
      return parsedValue as T;
    }

    // If the value cannot be converted to type T, throw an error
    throw new Error(`Cannot convert value to type ${typeof (null as T)}`);
  }
  */

  isInstanceOfSerializable(obj: any): obj is Serializable {
    // Check if obj is an instance of Serializable
    // Adjust the check based on the unique method or property of Serializable
    return obj && typeof obj === "object" && "serialize" in obj;
  }
}
