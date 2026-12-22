import { baseComponentProps } from '@openvue/core/usecomponent';

export const imageCompareProps = {
    ...baseComponentProps,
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
