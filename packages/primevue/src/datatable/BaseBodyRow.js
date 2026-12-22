import { baseComponentProps } from '@openvue/core/usecomponent';

export const bodyRowProps = {
    ...baseComponentProps,
    rowData: {
        type: Object,
        default: null
    },
    index: {
        type: Number,
        default: 0
    },
    value: {
        type: Array,
        default: null
    },
    groupRowsValue: {
        type: Array,
        default: null
    },
    columns: {
        type: null,
        default: null
    },
    frozenRow: {
        type: Boolean,
        default: false
    },
    empty: {
        type: Boolean,
        default: false
    },
    rowGroupMode: {
        type: String,
        default: null
    },
    groupRowsBy: {
        type: [Array, String, Function],
        default: null
    },
    expandableRowGroups: {
        type: Boolean,
        default: false
    },
    expandedRowGroups: {
        type: Array,
        default: null
    },
    first: {
        type: Number,
        default: 0
    },
    dataKey: {
        type: [String, Function],
        default: null
    },
    expandedRowIcon: {
        type: String,
        default: null
    },
    collapsedRowIcon: {
        type: String,
        default: null
    },
    expandedRows: {
        type: [Array, Object],
        default: null
    },
    selection: {
        type: [Array, Object],
        default: null
    },
    selectionKeys: {
        type: null,
        default: null
    },
    isRowSelected: Function,
    selectionSet: {
        type: Set,
        default: null
    },
    selectionMode: {
        type: String,
        default: null
    },
    contextMenu: {
        type: Boolean,
        default: false
    },
    contextMenuSelection: {
        type: Object,
        default: null
    },
    rowClass: {
        type: null,
        default: null
    },
    rowStyle: {
        type: null,
        default: null
    },
    rowGroupHeaderStyle: {
        type: null,
        default: null
    },
    editMode: {
        type: String,
        default: null
    },
    compareSelectionBy: {
        type: String,
        default: 'deepEquals'
    },
    editingRows: {
        type: Array,
        default: null
    },
    editingRowKeys: {
        type: null,
        default: null
    },
    editingMeta: {
        type: Object,
        default: null
    },
    templates: {
        type: null,
        default: null
    },
    scrollable: {
        type: Boolean,
        default: false
    },
    editButtonProps: {
        type: Object,
        default: null
    },
    virtualScrollerContentProps: {
        type: Object,
        default: null
    },
    isVirtualScrollerDisabled: {
        type: Boolean,
        default: false
    },
    expandedRowId: {
        type: String,
        default: null
    },
    nameAttributeSelector: {
        type: String,
        default: null
    }
};

export const bodyRowEmits = [
    'rowgroup-toggle',
    'row-click',
    'row-dblclick',
    'row-rightclick',
    'row-touchend',
    'row-keydown',
    'row-mousedown',
    'row-dragstart',
    'row-dragover',
    'row-dragleave',
    'row-dragend',
    'row-drop',
    'row-toggle',
    'radio-change',
    'checkbox-change',
    'cell-edit-init',
    'cell-edit-complete',
    'cell-edit-cancel',
    'row-edit-init',
    'row-edit-save',
    'row-edit-cancel',
    'editing-meta-change'
];
