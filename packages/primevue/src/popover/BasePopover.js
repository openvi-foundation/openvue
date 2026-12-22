import { baseComponentProps } from '@openvue/core/usecomponent';

export const popoverProps = {
    ...baseComponentProps,
    dismissable: {
        type: Boolean,
        default: true
    },
    appendTo: {
        type: [String, Object],
        default: 'body'
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    autoZIndex: {
        type: Boolean,
        default: true
    },
    breakpoints: {
        type: Object,
        default: null
    },
    closeOnEscape: {
        type: Boolean,
        default: true
    }
};

export const popoverEmits = ['show', 'hide'];
