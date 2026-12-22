import { baseComponentProps } from '@openvue/core/usecomponent';

export const headerCellProps = {
    ...baseComponentProps,
    column: {
        type: Object,
        default: null
    },
    resizableColumns: {
        type: Boolean,
        default: false
    },
    sortField: {
        type: [String, Function],
        default: null
    },
    sortOrder: {
        type: Number,
        default: null
    },
    multiSortMeta: {
        type: Array,
        default: null
    },
    sortMode: {
        type: String,
        default: 'single'
    },
    index: {
        type: Number,
        default: null
    },
    filterDisplay: {
        type: String,
        default: null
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

export const headerCellEmits = ['column-click', 'column-resizestart', 'filter-change', 'filter-apply', 'operator-change', 'matchmode-change', 'constraint-add', 'constraint-remove', 'apply-click'];
