import { baseComponentProps } from '@openvue/core/usecomponent';

export const chipProps = {
    ...baseComponentProps,
    label: {
        type: [String, Number],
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
    removable: {
        type: Boolean,
        default: false
    },
    removeIcon: {
        type: String,
        default: undefined
    }
};

export const chipEmits = ['remove'];
