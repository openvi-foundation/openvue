import { baseComponentProps } from '@openvue/core/usecomponent';

export const toastProps = {
    ...baseComponentProps,
    group: {
        type: String,
        default: null
    },
    position: {
        type: String,
        default: 'top-right'
    },
    autoZIndex: {
        type: Boolean,
        default: true
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    breakpoints: {
        type: Object,
        default: null
    },
    closeIcon: {
        type: String,
        default: undefined
    },
    infoIcon: {
        type: String,
        default: undefined
    },
    warnIcon: {
        type: String,
        default: undefined
    },
    errorIcon: {
        type: String,
        default: undefined
    },
    successIcon: {
        type: String,
        default: undefined
    },
    closeButtonProps: {
        type: null,
        default: null
    },
    onMouseEnter: {
        type: Function,
        default: undefined
    },
    onMouseLeave: {
        type: Function,
        default: undefined
    },
    onClick: {
        type: Function,
        default: undefined
    }
};

export const toastEmits = ['close', 'life-end'];
