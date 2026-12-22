import { baseComponentProps } from '@openvue/core/usecomponent';

export const progressSpinnerProps = {
    ...baseComponentProps,
    strokeWidth: {
        type: String,
        default: '2'
    },
    fill: {
        type: String,
        default: 'none'
    },
    animationDuration: {
        type: String,
        default: '2s'
    }
};
