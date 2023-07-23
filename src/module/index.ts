
export class Module {
    static forRoot: (config: any) => Module;
    static forChild: (config: any) => Module;
}

export * from "./decorators";
//https://generic-ui.com/blog/angular-module-for-root-pattern
