import { baseComponentProps } from '@openvue/core/usecomponent';

export const tableHeaderProps = {
    ...baseComponentProps,
    columnGroup: {
        type: null,
        default: null
    },
    columns: {
        type: null,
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
    resizableColumns: {
        type: Boolean,
        default: false
    },
    allRowsSelected: {
        type: Boolean,
        default: false
    },
    empty: {
        type: Boolean,
        default: false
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
    reorderableColumns: {
        type: Boolean,
        default: false
    },
    first: {
        type: Number,
        default: 0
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

export const tableHeaderEmits = [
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
