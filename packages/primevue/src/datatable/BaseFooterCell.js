import { baseComponentProps } from '@openvue/core/usecomponent';

export const footerCellProps = {
    ...baseComponentProps,
    column: {
        type: Object,
        default: null
    },
    index: {
        type: Number,
        default: null
    }
};
