import type { ComputedRef } from 'vue';
import type { UseComponentReturn } from '@openvue/core/usecomponent';
import type { UseEditableHolderReturn } from '@openvue/core/useeditableholder';

export declare const inputProps: Record<string, any>;
export declare const inputEmits: string[];

export interface UseInputReturn extends UseEditableHolderReturn {
    $pcFluid: any;
    $variant: ComputedRef<string | null | undefined>;
    $fluid: ComputedRef<boolean>;
    /** @deprecated use $fluid */
    hasFluid: ComputedRef<boolean>;
}

export declare function useInput(base: UseComponentReturn, props: Record<string, any>, emit: (event: any, ...args: any[]) => void, fluidDefault?: null): UseInputReturn;
