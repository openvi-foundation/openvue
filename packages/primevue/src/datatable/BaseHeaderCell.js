import { baseComponentProps } from '@openvue/core/usecomponent';

export const headerCellProps = {
    ...baseComponentProps,
    column: {
        type: Object,
        default: null
    },
    index: {
        type: Number,
        default: null
    },
    resizableColumns: {
        type: Boolean,
        default: false
    },
    groupRowsBy: {
        type: [Array, String, Function],
        default: null
    },
    sortMode: {
        type: String,
        default: 'single'
    },
    groupRowSortField: {
        type: [String, Function],
        default: null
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
    allRowsSelected: {
        type: Boolean,
        default: false
    },
    empty: {
        type: Boolean,
        default: false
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
    filterColumn: {
        type: Boolean,
        default: false
    },
    reorderableColumns: {
        type: Boolean,
        default: false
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

export const headerCellEmits = [
    'column-click',
    'column-mousedown',
    'column-dragstart',
    'column-dragover',
    'column-dragleave',
    'column-drop',
    'column-resizestart',
    'checkbox-change',
    'filter-change',
    'filter-apply',
    'operator-change',
    'matchmode-change',
    'constraint-add',
    'constraint-remove',
    'filter-clear',
    'apply-click'
];
