import { baseComponentProps } from '@openvue/core/usecomponent';

export const rowRadioButtonProps = {
    ...baseComponentProps,
    value: null,
    checked: null,
    name: null,
    column: null,
    index: {
        type: Number,
        default: null
    }
};

export const rowRadioButtonEmits = ['change'];
