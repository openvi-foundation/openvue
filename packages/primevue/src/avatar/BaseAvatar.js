import { baseComponentProps } from '@openvue/core/usecomponent';

export const avatarProps = {
    ...baseComponentProps,
    label: {
        type: String,
        default: null
    },
    icon: {
        type: String,
        default: null
    },
    image: {
        type: String,
        default: null
    },
    size: {
        type: String,
        default: 'normal'
    },
    shape: {
        type: String,
        default: 'square'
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

export const avatarEmits = ['error'];
