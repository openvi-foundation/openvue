import { baseComponentProps } from '@openvue/core/usecomponent';

export const rowsPerPageDropdownProps = {
    ...baseComponentProps,
    options: Array,
    rows: Number,
    disabled: Boolean,
    templates: null
};

export const rowsPerPageDropdownEmits = ['rows-change'];
