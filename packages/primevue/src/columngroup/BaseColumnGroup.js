import { baseComponentProps } from '@openvue/core/usecomponent';

export const columnGroupProps = {
    ...baseComponentProps,
    type: {
        type: String,
        default: null
    }
};
