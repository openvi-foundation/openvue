import { baseComponentProps } from '@openvue/core/usecomponent';

export const badgeProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: null
    },
    severity: {
        type: String,
        default: null
    },
    size: {
        type: String,
        default: null
    }
};
