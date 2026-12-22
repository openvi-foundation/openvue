import { baseComponentProps } from '@openvue/core/usecomponent';

export const fieldsetProps = {
    ...baseComponentProps,
    legend: String,
    toggleable: Boolean,
    collapsed: Boolean,
    toggleButtonProps: {
        type: null,
        default: null
    }
};

export const fieldsetEmits = ['update:collapsed', 'toggle'];
