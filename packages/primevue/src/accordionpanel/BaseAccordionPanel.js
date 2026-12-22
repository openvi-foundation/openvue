import { baseComponentProps } from '@openvue/core/usecomponent';

export const accordionPanelProps = {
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
        default: 'DIV'
    },
    asChild: {
        type: Boolean,
        default: false
    }
};
