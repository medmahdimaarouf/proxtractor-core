import * as chalk from 'chalk';

export const INVALID_CLASS_IN_MODULE = (moduleName: any, className: any) => {
  return `Invalid ${module} , unknown class ${className} decoration type `;
};

export const INVALID_MODULE_DECLARATION = (className: string, moduleName: string) => {
  return `Unknown decoration of ${className} declared in module ${moduleName} 
  declaration in module should be @Task , @Action or @DataPipe decoratored class`;
};

export const INVALID_MODULE_EXPORT = (exportName: string, moduleName: string) => {
  return `Invalid export memeber ${exportName} by the module ${moduleName}
  An exported member should be a @Module , @Action , @DataPipe or @Task decoratored class or a provider reference`;
};

export const UNDEFINED_MODULE_EXPORT = (exportName: string, moduleName: string) => {
  return `An exported memeber ${exportName} by the module ${moduleName} is not declared in its local scope or imported by another`;
};

export const INVALID_ACTION_CLASS = (className: string, moduleName: string) => {
  return `Invlaid action class ${className} in module ${moduleName}
  ${className} Action should extends 'Action' base abstract class`;
};

export const INVALID_MODULE_IMPORTED_DECORATION = (className: string, moduleName: string) => {
  return `Unknown import type of ${className} in module ${moduleName} 
  The imported ${className} is not a @Module annotation`;
};

export const CLASHING_MODULES_IMPORT = (importModule: string, moduleName: string) => {
  return `The import of ${importModule} in module ${moduleName} clashes with the same by different import mechanism`;
};

export const MODULE_IMPORT_EXPORT_CLASHING = (className: any, moduleName: any) => {
  return `The imported dependency ${className} in module ${moduleName} clashed with the same by a different module host`;
};

export const INVALID_MODULE_MESSAGE = (moduleName: any, parentModuleName: any) => {
  return `Invalid @Module ${moduleName} imported in ${parentModuleName || "root"} module `;
};

export const INVALID_MODULE_EXPORT_MESSAGE = (moduleName: any, parentModuleName: any) => {
  return `Invalid item ${moduleName} exported in ${parentModuleName || "root"} module `;
};

export const INVALID_PROVIDER_MESSAGE = (obj: Object, moduleName: string) => `${String(obj.constructor.name).toString()} is not an @Injectable or a valid provider in module ${moduleName} `;

export const CIRCULAR_MODULE_DEPENDENCY_MESSAGE = (name: string, parent: string) => `Module ${name} is a circular dependency of module ${parent}`;


export const TASK_BUILD_EXCEPTION_MESSAGE =  (taskName:string,templatePath:string, moduleName: string,message:String)=>
`${chalk.redBright(`X Error : failed to build Task ${taskName} in module ${moduleName} :`)} ${message}
${chalk.blueBright(templatePath)} `;	


export const INVALID_RESSOURCE_NAME_EXCEPTION_MESSAGE =  (ressourceName:string,ressourcePath:string)=>
`${chalk.redBright(`X Error : failed to load ressource '${ressourceName}' in path ${ressourcePath} :`)} file ${ressourceName} is not found`;	