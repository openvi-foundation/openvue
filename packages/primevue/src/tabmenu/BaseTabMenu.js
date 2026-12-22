import { baseComponentProps } from '@openvue/core/usecomponent';

export const tabMenuProps = {
    ...baseComponentProps,
    model: {
        type: Array,
        default: null
    },
    activeIndex: {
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

export const tabMenuEmits = ['update:activeIndex', 'tab-change'];
