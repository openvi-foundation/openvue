import { baseComponentProps } from '@openvue/core/usecomponent';

export const nextPageLinkProps = {
    ...baseComponentProps,
    template: {
        type: Function,
        default: null
    }
};
