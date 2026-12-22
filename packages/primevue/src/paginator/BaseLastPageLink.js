import { baseComponentProps } from '@openvue/core/usecomponent';

export const lastPageLinkProps = {
    ...baseComponentProps,
    template: {
        type: Function,
        default: null
    }
};
