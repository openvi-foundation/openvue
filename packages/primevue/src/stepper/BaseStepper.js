import { baseComponentProps } from '@openvue/core/usecomponent';

export const stepperProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
    },
    linear: {
        type: Boolean,
        default: false
    }
};

export const stepperEmits = ['update:value'];
