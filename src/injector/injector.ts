/**
 * @license
 * Copyright Google Inc. All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */

import {stringify} from './facade/lang';
import {Type} from './facade/type';

import {InjectionToken} from './injection_token';
import { Module } from './module';

const _THROW_IF_NOT_FOUND = new Object();
export const THROW_IF_NOT_FOUND = _THROW_IF_NOT_FOUND;

class _NullInjector implements Injector {
  get(token: any, notFoundValue: any = _THROW_IF_NOT_FOUND): any {
    if (notFoundValue === _THROW_IF_NOT_FOUND) {
      throw new Error(`No provider for ${stringify(token)}!`);
    }
    return notFoundValue;
  }
}

/**
 * @whatItDoes Injector interface
 * @howToUse
 * ```
 * const injector: Injector = ...;
 * injector.get(...);
 * ```
 *
 * @description
 * For more details, see the {@linkDocs guide/dependency-injection "Dependency Injection Guide"}.
 *
 * ### Example
 *
 * {@example core/di/ts/injector_spec.ts region='Injector'}
 *
 * `Injector` returns itself when given `Injector` as a token:
 * {@example core/di/ts/injector_spec.ts region='injectInjector'}
 *
 * @stable
 */
export abstract class AbstarctInjector {
  /**
   * Retrieves an instance from the injector based on the provided token.
   * If not found:
   * - Throws {@link NoProviderError} if no `notFoundValue` that is not equal to
   * Injector.THROW_IF_NOT_FOUND is given
   * - Returns the `notFoundValue` otherwise
   */
  abstract get<T>(token: Type<T>|InjectionToken<T>, notFoundValue?: T): T;
  /**
   * @deprecated from v4.0.0 use Type<T> or InjectToken<T>
   * @suppress {duplicate}
   */
  abstract get(token: any, notFoundValue?: any): any;
}


export class NullInjector extends AbstarctInjector {
  get<T>(token: InjectionToken<T>): T {
    throw new Error(`No provider found for ${String(token)}`);
  }
}

export class Injector {
  constructor(private readonly module: Module) {}

  public get<T>(token: InjectionToken<T>): T {
    const provider = this.module.getProvider(token);

    if (!provider) {
      throw new Error(`No provider found for ${String(token)}`);
    }

    if (this.module.injectables.has(token)) {
      return this.createInstance(this.module.injectables.get(token)!.metaType);
    }

    if (this.module.actions.has(token)) {
      return this.createInstance(this.module.actions.get(token)!.metaType);
    }

    if (this.module.dataPipes.has(token)) {
      return this.createInstance(this.module.dataPipes.get(token)!.metaType);
    }

    if (this.module.tasks.has(token)) {
      return this.createInstance(this.module.tasks.get(token)!.metaType);
    }

    throw new Error(`Unsupported provider type for ${String(token)}`);
  }

  private createInstance<T>(type: Type<T>): T {
    const dependencies = Reflect.getMetadata('design:paramtypes', type) || [];
    const injections = dependencies.map((dependency: any) => this.get(dependency));
    return new type(...injections);
  }
}