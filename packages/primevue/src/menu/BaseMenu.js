import { baseComponentProps } from '@openvue/core/usecomponent';

export const menuProps = {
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
    autoZIndex: {
        type: Boolean,
        default: true
    },
    baseZIndex: {
        type: Number,
        default: 0
    },
    tabindex: {
        type: Number,
        default: 0
    },
    ariaLabel: {
        type: String,
        default: null
    },
    ariaLabelledby: {
        type: String,
        default: null
    }
};

export const menuEmits = ['show', 'hide', 'focus', 'blur'];
