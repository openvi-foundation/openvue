import { baseComponentProps } from '@openvue/core/usecomponent';

export const tieredMenuProps = {
    ...baseComponentProps,
    popup: {
        type: Boolean,
        default: false
    },
    model: {
        type: Array,
        default: null
    },
    appendTo: {
        type: [String, Object],
        default: 'body'
    },
    breakpoint: {
        type: String,
        default: '960px'
    },
    autoZIndex: {
        type: Boolean,
        default: true
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    disabled: {
        type: Boolean,
        default: false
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

export const tieredMenuEmits = ['focus', 'blur', 'before-show', 'before-hide', 'hide', 'show'];
