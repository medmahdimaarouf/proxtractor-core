export const INVALID_CLASS_IN_MODULE = (moduleName: any, className: any) => {
  return `Invalid ${module} , unknown class ${className} decoration type `;
};

export const INVALID_MODULE_MESSAGE = (moduleName:any,parentModuleName:any)=>{
  return `Invalid @Module ${moduleName} imported in ${parentModuleName || 'root'} module `;
}
