export const INVALID_CLASS_IN_MODULE = (moduleName: any, className: any) => {
  return `Invalid ${module} , unknown class ${className} decoration type `;
};

export const INVALID_MODULE_MESSAGE = (moduleName: any, parentModuleName: any) => {
  return `Invalid @Module ${moduleName} imported in ${parentModuleName || "root"} module `;
};

export const INVALID_MODULE_EXPORT_MESSAGE = (moduleName: any, parentModuleName: any) => {
  return `Invalid item ${moduleName} exported in ${parentModuleName || "root"} module `;
};

export const INVALID_PROVIDER_MESSAGE = (obj: Object) => `${String(obj.constructor.name).toString()} is not an @Injectable or a valid provider `;

export const CIRCULAR_MODULE_DEPENDENCY_MESSAGE = (name: string, parent: string) => `Module ${name} is a circular dependency of module ${parent}`;
