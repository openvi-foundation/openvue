import { baseComponentProps } from '@openvue/core/usecomponent';

export const jumpToPageDropdownProps = {
    ...baseComponentProps,
    page: Number,
    pageCount: Number,
    disabled: Boolean,
    templates: null
};

export const jumpToPageDropdownEmits = ['page-change'];
