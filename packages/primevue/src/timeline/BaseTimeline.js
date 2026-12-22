import { baseComponentProps } from '@openvue/core/usecomponent';

export const timelineProps = {
    ...baseComponentProps,
    value: null,
    align: {
        mode: String,
        default: 'left'
    },
    layout: {
        mode: String,
        default: 'vertical'
    },
    dataKey: null
};
