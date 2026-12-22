import { baseComponentProps } from '@openvue/core/usecomponent';

export const accordionContentProps = {
    ...baseComponentProps,
    as: {
        type: [String, Object],
        default: 'DIV'
    },
    asChild: {
        type: Boolean,
        default: false
    }
};
