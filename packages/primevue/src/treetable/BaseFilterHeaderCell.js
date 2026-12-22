import { baseComponentProps } from '@openvue/core/usecomponent';

export const filterHeaderCellProps = {
    ...baseComponentProps,
    column: {
        type: Object,
        default: null
    },
    index: {
        type: Number,
        default: null
    },
    display: {
        type: String,
        default: 'row'
    },
    filters: {
        type: Object,
        default: null
    },
    filtersStore: {
        type: Object,
        default: null
    },
    filterInputProps: {
        type: null,
        default: null
    },
    filterButtonProps: {
        type: null,
        default: null
    }
};

export const filterHeaderCellEmits = ['filter-change', 'filter-apply', 'operator-change', 'matchmode-change', 'constraint-add', 'constraint-remove', 'apply-click'];
