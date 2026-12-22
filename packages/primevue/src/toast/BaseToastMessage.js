import { baseComponentProps } from '@openvue/core/usecomponent';

export const toastMessageProps = {
    ...baseComponentProps,
    message: {
        type: null,
        default: null
    },
    templates: {
        type: Object,
        default: null
    },
    closeIcon: {
        type: String,
        default: null
    },
    infoIcon: {
        type: String,
        default: null
    },
    warnIcon: {
        type: String,
        default: null
    },
    errorIcon: {
        type: String,
        default: null
    },
    successIcon: {
        type: String,
        default: null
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

export const toastMessageEmits = ['close'];
