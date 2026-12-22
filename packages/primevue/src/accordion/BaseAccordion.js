import { baseComponentProps } from '@openvue/core/usecomponent';

export const accordionProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number, Array],
        default: undefined
    },
    multiple: {
        type: Boolean,
        default: false
    },
    lazy: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
        default: 0
    },
    selectOnFocus: {
        type: Boolean,
        default: false
    },
    expandIcon: {
        type: String,
        default: undefined
    },
    collapseIcon: {
        type: String,
        default: undefined
    },
    activeIndex: {
        type: [Number, Array],
        default: null
    }
};

export const accordionEmits = ['update:value', 'update:activeIndex', 'tab-open', 'tab-close', 'tab-click'];
