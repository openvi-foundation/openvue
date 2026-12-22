import { baseComponentProps } from '@openvue/core/usecomponent';

export const messageProps = {
    ...baseComponentProps,
    severity: {
        type: String,
        default: 'info'
    },
    closable: {
        type: Boolean,
        default: false
    },
    life: {
        type: Number,
        default: null
    },
    icon: {
        type: String,
        default: undefined
    },
    closeIcon: {
        type: String,
        default: undefined
    },
    closeButtonProps: {
        type: null,
        default: null
    },
    size: {
        type: String,
        default: null
    },
    variant: {
        type: String,
        default: null
    }
};

export const messageEmits = ['close', 'life-end'];
