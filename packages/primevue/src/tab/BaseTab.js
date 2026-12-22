import { baseComponentProps } from '@openvue/core/usecomponent';

export const tabProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
    },
    disabled: {
        type: Boolean,
        default: false
    },
    as: {
        type: [String, Object],
        default: 'BUTTON'
    },
    asChild: {
        type: Boolean,
        default: false
    }
};
