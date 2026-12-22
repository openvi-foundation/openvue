import { baseComponentProps } from '@openvue/core/usecomponent';

export const scrollPanelProps = {
    ...baseComponentProps,
    step: {
        type: Number,
        default: 5
    }
};
