import { baseComponentProps } from '@openvue/core/usecomponent';

export const pageLinksProps = {
    ...baseComponentProps,
    value: Array,
    page: Number
};

export const pageLinksEmits = ['click'];
