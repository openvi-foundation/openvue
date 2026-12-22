import type { ComputedRef } from 'vue';

export interface UseComponentOptions {
    /** Component name: pass-through key, `data-pc-name` and global pt lookup. */
    name: string;
    /** The result of defineProps(); must include `baseComponentProps`. */
    props: Record<string, any>;
    /** The component's style (BaseStyle.extend(...)). */
    style?: any;
    /** Host component name for sub-components that resolve pass-through through a host. */
    hostName?: string;
    /** reactive() with the component state; exposed to pass-through functions as `state`. */
    state?: Record<string, any>;
    /** Extra injection keys to provide this instance under, e.g. ['$pcButton']. */
    provides?: string[];
    /** Root element getter, exposed as `instance.$el`. */
    el?: () => Element | null | undefined;
}

export interface UseComponentReturn {
    /** Facade passed to pass-through and style functions as `instance`. */
    instance: any;
    attrs: Record<string, any>;
    slots: Record<string, any>;
    $attrs: Record<string, any>;
    $slots: Record<string, any>;
    state: Record<string, any>;
    /** @internal */
    canSkipPT: () => boolean;
    ptm(key?: string, params?: object): any;
    ptmi(key?: string, params?: object): any;
    ptmo(obj?: object, key?: string, params?: object): any;
    cx(key?: string, params?: object): any;
    sx(key?: string, when?: boolean, params?: object): any;
    isUnstyled: ComputedRef<boolean | undefined>;
    $id: ComputedRef<string>;
    $attrSelector: string;
    $inProps: ComputedRef<Record<string, any>>;
    $parentInstance: any;
    getPrimeVue(): any;
    getConfig(): any;
    /** Add members from a composable without evaluating PT yet. */
    register<T extends Record<string, any>>(entries: T): T;
    /** Finish setup once all members are available to PT and style callbacks. */
    finishSetup(): void;
    finishSetup<T extends Record<string, any>>(entries: T): T;
    /** Compatibility alias for finishSetup. */
    define(): void;
    define<T extends Record<string, any>>(entries: T): T;
}

export declare const baseComponentProps: {
    pt: { type: ObjectConstructor; default: undefined };
    ptOptions: { type: ObjectConstructor; default: undefined };
    unstyled: { type: BooleanConstructor; default: undefined };
    dt: { type: ObjectConstructor; default: undefined };
};

/** Object whose properties read the template refs with those names. */
export declare function useTemplateRefs<K extends string>(names: K[] | Record<K, string>): Record<K, any>;

/** Splits pt bound to a `<transition>` into its own props and the attributes it would hand down to the animated element. */
export declare function splitTransitionAttrs(value?: Record<string, any>): { props: Record<string, any>; attrs: Record<string, any> };

/** Same component under another name (replaces `extends` for aliases). */
export declare function defineComponentAlias<T>(component: T, name: string, deprecationMessage?: string, overrides?: Record<string, any>): T;

export declare function useComponent(options: UseComponentOptions): UseComponentReturn;
