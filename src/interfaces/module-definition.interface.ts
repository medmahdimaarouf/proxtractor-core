import { ForwardReference, ModuleWithProviders, Type } from "@proxtractor/common";

export type ModuleDefinition = Type<any> | ModuleWithProviders | Promise<ModuleWithProviders> | ForwardReference;
