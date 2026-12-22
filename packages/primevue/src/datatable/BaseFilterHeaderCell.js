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
    allRowsSelected: {
        type: Boolean,
        default: false
    },
    empty: {
        type: Boolean,
        default: false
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
    rowGroupMode: {
        type: String,
        default: null
    },
    groupRowsBy: {
        type: [Array, String, Function],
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

export const filterHeaderCellEmits = ['checkbox-change', 'filter-change', 'filter-apply', 'operator-change', 'matchmode-change', 'constraint-add', 'constraint-remove', 'apply-click'];
