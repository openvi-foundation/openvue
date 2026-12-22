import { baseComponentProps } from '@openvue/core/usecomponent';

export const menubarProps = {
    ...baseComponentProps,
    model: {
        type: Array,
        default: null
    },
    buttonProps: {
        type: null,
        default: null
    },
    breakpoint: {
        type: String,
        default: '960px'
    },
    ariaLabelledby: {
        type: String,
        default: null
    },
    ariaLabel: {
        type: String,
        default: null
    }
};

export const menubarEmits = ['focus', 'blur'];
