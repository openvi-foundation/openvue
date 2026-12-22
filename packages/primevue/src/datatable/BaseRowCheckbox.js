import { baseComponentProps } from '@openvue/core/usecomponent';

export const rowCheckboxProps = {
    ...baseComponentProps,
    value: null,
    checked: null,
    column: null,
    rowCheckboxIconTemplate: {
        type: Function,
        default: null
    },
    index: {
        type: Number,
        default: null
    }
};

export const rowCheckboxEmits = ['change'];
