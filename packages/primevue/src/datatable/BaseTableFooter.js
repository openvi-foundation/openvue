import { baseComponentProps } from '@openvue/core/usecomponent';

export const tableFooterProps = {
    ...baseComponentProps,
    columnGroup: {
        type: null,
        default: null
    },
    columns: {
        type: Object,
        default: null
    }
};
