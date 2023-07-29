/**
 * @license
 * Copyright Google Inc. All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */

import { Type } from './utils';


export type TypeProvider = Type<any>;


export interface ValueProvider {
 
  provide: any;


  useValue: any;


  multi?: boolean;
}

export interface ClassProvider {
  
  provide: any;

  useClass: Type<any>;


  multi?: boolean;
}


export interface ExistingProvider {

  provide: any;

  useExisting: any;

  multi?: boolean;
}


export interface FactoryProvider {
 
  provide: any;


  useFactory: Function;


  deps?: any[];


  multi?: boolean;
}

export type Provider = TypeProvider | ValueProvider | ClassProvider | ExistingProvider | FactoryProvider | any[];
