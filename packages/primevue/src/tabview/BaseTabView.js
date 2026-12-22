import { baseComponentProps } from '@openvue/core/usecomponent';

export const tabViewProps = {
    ...baseComponentProps,
    activeIndex: {
        type: Number,
        default: 0
    },
    lazy: {
        type: Boolean,
        default: false
    },
    scrollable: {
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
    prevButtonProps: {
        type: null,
        default: null
    },
    nextButtonProps: {
        type: null,
        default: null
    },
    prevIcon: {
        type: String,
        default: undefined
    },
    nextIcon: {
        type: String,
        default: undefined
    }
};

export const tabViewEmits = ['update:activeIndex', 'tab-change', 'tab-click'];
