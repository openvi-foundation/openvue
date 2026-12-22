import { baseComponentProps } from '@openvue/core/usecomponent';

export const blockUIProps = {
    ...baseComponentProps,
    blocked: {
        type: Boolean,
        default: false
    },
    fullScreen: {
        type: Boolean,
        default: false
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    autoZIndex: {
        type: Boolean,
        default: true
    }
};

export const blockUIEmits = ['block', 'unblock'];
