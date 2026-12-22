import { baseComponentProps } from '@openvue/core/usecomponent';

export const meterGroupProps = {
    ...baseComponentProps,
    value: {
        type: Array,
        default: null
    },
    min: {
        type: Number,
        default: 0
    },
    max: {
        type: Number,
        default: 100
    },
    orientation: {
        type: String,
        default: 'horizontal'
    },
    labelPosition: {
        type: String,
        default: 'end'
    },
    labelOrientation: {
        type: String,
        default: 'horizontal'
    }
};
