import { baseComponentProps } from '@openvue/core/usecomponent';

export const tabsProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
    },
    lazy: {
        type: Boolean,
        default: false
    },
    scrollable: {
        type: Boolean,
        default: false
    },
    showNavigators: {
        type: Boolean,
        default: true
    },
    tabindex: {
        type: Number,
        default: 0
    },
    selectOnFocus: {
        type: Boolean,
        default: false
    }
};

export const tabsEmits = ['update:value'];
