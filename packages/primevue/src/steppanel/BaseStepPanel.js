import { baseComponentProps } from '@openvue/core/usecomponent';

export const stepPanelProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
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
