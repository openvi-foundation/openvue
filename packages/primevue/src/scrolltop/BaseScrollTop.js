import { baseComponentProps } from '@openvue/core/usecomponent';

export const scrollTopProps = {
    ...baseComponentProps,
    target: {
        type: String,
        default: 'window'
    },
    threshold: {
        type: Number,
        default: 400
    },
    icon: {
        type: String,
        default: undefined
    },
    behavior: {
        type: String,
        default: 'smooth'
    },
    buttonProps: {
        type: Object,
        default: () => {
            return { rounded: true };
        }
    }
};
