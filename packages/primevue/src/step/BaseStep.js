import { baseComponentProps } from '@openvue/core/usecomponent';

export const stepProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
    },
    disabled: {
        type: Boolean,
        default: false
    },
    asChild: {
        type: Boolean,
        default: false
    },
    as: {
        type: [String, Object],
        default: 'DIV'
    }
};
