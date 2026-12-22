import { baseComponentProps } from '@openvue/core/usecomponent';

export const headerCheckboxProps = {
    ...baseComponentProps,
    checked: null,
    disabled: null,
    column: null,
    headerCheckboxIconTemplate: {
        type: Function,
        default: null
    }
};

export const headerCheckboxEmits = ['change'];
