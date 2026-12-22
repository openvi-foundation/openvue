import { baseComponentProps } from '@openvue/core/usecomponent';

export const splitterPanelProps = {
    ...baseComponentProps,
    size: {
        type: Number,
        default: null
    },
    minSize: {
        type: Number,
        default: null
    }
};
