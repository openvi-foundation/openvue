import { baseComponentProps } from '@openvue/core/usecomponent';

export const prevPageLinkProps = {
    ...baseComponentProps,
    template: {
        type: Function,
        default: null
    }
};
