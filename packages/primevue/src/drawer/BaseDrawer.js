import { baseComponentProps } from '@openvue/core/usecomponent';

export const drawerProps = {
    ...baseComponentProps,
    visible: {
        type: Boolean,
        default: false
    },
    position: {
        type: String,
        default: 'left'
    },
    header: {
        type: null,
        default: null
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    autoZIndex: {
        type: Boolean,
        default: true
    },
    dismissable: {
        type: Boolean,
        default: true
    },
    showCloseIcon: {
        type: Boolean,
        default: true
    },
    closeButtonProps: {
        type: Object,
        default: () => {
            return { severity: 'secondary', text: true, rounded: true };
        }
    },
    closeIcon: {
        type: String,
        default: undefined
    },
    modal: {
        type: Boolean,
        default: true
    },
    blockScroll: {
        type: Boolean,
        default: false
    },
    closeOnEscape: {
        type: Boolean,
        default: true
    }
};

export const drawerEmits = ['update:visible', 'show', 'after-show', 'hide', 'after-hide', 'before-hide'];
