import { baseComponentProps } from '@openvue/core/usecomponent';

export const stepItemProps = {
    ...baseComponentProps,
    value: {
        type: [String, Number],
        default: undefined
    }
};
