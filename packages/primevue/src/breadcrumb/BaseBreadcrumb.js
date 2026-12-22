import { baseComponentProps } from '@openvue/core/usecomponent';

export const breadcrumbProps = {
    ...baseComponentProps,
    model: {
        type: Array,
        default: null
    },
    home: {
        type: null,
        default: null
    }
};
