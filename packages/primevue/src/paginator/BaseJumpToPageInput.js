import { baseComponentProps } from '@openvue/core/usecomponent';

export const jumpToPageInputProps = {
    ...baseComponentProps,
    page: Number,
    pageCount: Number,
    disabled: Boolean
};

export const jumpToPageInputEmits = ['page-change'];
