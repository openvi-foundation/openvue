import { baseComponentProps } from '@openvue/core/usecomponent';

export const dividerProps = {
    ...baseComponentProps,
    align: {
        type: String,
        default: null
    },
    layout: {
        type: String,
        default: 'horizontal'
    },
    type: {
        type: String,
        default: 'solid'
    }
};
