import { baseComponentProps } from '@openvue/core/usecomponent';

export const accordionHeaderProps = {
    ...baseComponentProps,
    as: {
        type: [String, Object],
        default: 'BUTTON'
    },
    asChild: {
        type: Boolean,
        default: false
    }
};
