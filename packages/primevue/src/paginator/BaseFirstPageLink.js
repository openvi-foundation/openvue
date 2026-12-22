import { baseComponentProps } from '@openvue/core/usecomponent';

export const firstPageLinkProps = {
    ...baseComponentProps,
    template: {
        type: Function,
        default: null
    }
};
