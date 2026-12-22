import type { ComputedRef, Ref } from 'vue';
import type { UseComponentReturn } from '@openvue/core/usecomponent';

export declare const editableHolderProps: Record<string, any>;
export declare const editableHolderEmits: string[];

export interface UseEditableHolderReturn {
    $pcForm: any;
    $pcFormField: any;
    formField: Ref<Record<string, any>>;
    $formControl: ComputedRef<any>;
    $formNovalidate: ComputedRef<boolean | undefined>;
    $formName: ComputedRef<string | undefined>;
    $formDefaultValue: ComputedRef<any> | undefined;
    $formValue: ComputedRef<any> | undefined;
    $filled: ComputedRef<boolean>;
    $invalid: ComputedRef<boolean | undefined>;
    controlled: ComputedRef<boolean>;
    writeValue(value: any, event?: Event): void;
    findNonEmpty(...values: any[]): any;
    /** @deprecated use $filled */
    filled: ComputedRef<boolean>;
}

export declare function useEditableHolder(base: UseComponentReturn, props: Record<string, any>, emit: (event: any, ...args: any[]) => void): UseEditableHolderReturn;
