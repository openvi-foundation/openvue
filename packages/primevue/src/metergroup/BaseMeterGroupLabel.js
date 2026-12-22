import { baseComponentProps } from '@openvue/core/usecomponent';

export const meterGroupLabelProps = {
    ...baseComponentProps,
    value: {
        type: Array,
        default: null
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
