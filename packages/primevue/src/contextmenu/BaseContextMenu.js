import { baseComponentProps } from '@openvue/core/usecomponent';

export const contextMenuProps = {
    ...baseComponentProps,
    model: {
        type: Array,
        default: null
    },
    appendTo: {
        type: [String, Object],
        default: 'body'
    },
    autoZIndex: {
        type: Boolean,
        default: true
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    global: {
        type: Boolean,
        default: false
    },
    breakpoint: {
        type: String,
        default: '960px'
    },
    tabindex: {
        type: Number,
        default: 0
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

export const contextMenuEmits = ['focus', 'blur', 'show', 'hide', 'before-show', 'before-hide'];
