import { baseComponentProps } from '@openvue/core/usecomponent';

export const megaMenuProps = {
    ...baseComponentProps,
    model: {
        type: Array,
        default: null
    },
    orientation: {
        type: String,
        default: 'horizontal'
    },
    breakpoint: {
        type: String,
        default: '960px'
    },
    disabled: {
        type: Boolean,
        default: false
    },
    tabindex: {
        type: Number,
        default: 0
    },
    scrollHeight: {
        type: String,
        default: '20rem'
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

export const megaMenuEmits = ['focus', 'blur'];
