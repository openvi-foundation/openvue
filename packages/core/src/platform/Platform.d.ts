/** @internal Not a public API. */
export declare const isVapor: boolean;
export declare function useComponentName(fallback: string): string;
export declare function useComponentType(): any;
export declare function usePassedPropKeys(props?: Record<string, any>): () => string[];
export declare function useRenderParent(): () => any;
export declare function registerInstanceFacade(facade: object): void;
export declare function useGlobalPrimeVue(): () => any;
export declare function runSetupHook(fn: () => any, hook?: 'bc' | 'c'): any;
export declare function useRootElement(): { readonly value: any };
export declare function useInstanceRefs(): () => Record<string, any> | undefined;
export declare function toPlatformDirective<T>(directive: T): T;
