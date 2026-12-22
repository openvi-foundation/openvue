import { baseComponentProps } from '@openvue/core/usecomponent';

export const progressBarProps = {
    ...baseComponentProps,
    value: {
        type: Number,
        default: null
    },
    mode: {
        type: String,
        default: 'determinate'
    },
    showValue: {
        type: Boolean,
        default: true
    }
};
