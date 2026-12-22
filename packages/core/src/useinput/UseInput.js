import { editableHolderProps, useEditableHolder } from '@openvue/core/useeditableholder';
import { computed, inject } from 'vue';

export const inputProps = {
    ...editableHolderProps,
    size: {
        type: String,
        default: null
    },
    fluid: {
        type: Boolean,
        default: null
    },
    variant: {
        type: String,
        default: null
    }
};

export { editableHolderEmits as inputEmits } from '@openvue/core/useeditableholder';

// fluidDefault: some components expose null when there is no Fluid parent.
export function useInput(base, props, emit, fluidDefault) {
    const holder = useEditableHolder(base, props, emit);
    const $pcFluid = inject('$pcFluid', fluidDefault);
    const $variant = computed(() => props.variant ?? (base.getConfig()?.inputStyle || base.getConfig()?.inputVariant));
    const $fluid = computed(() => props.fluid ?? !!$pcFluid);

    return {
        ...holder,
        ...base.register({
            $pcFluid,
            $variant,
            $fluid,
            // @deprecated use $fluid instead
            hasFluid: $fluid
        })
    };
}
