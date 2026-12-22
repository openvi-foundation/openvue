import { baseComponentProps } from '@openvue/core/usecomponent';

export const bodyCellProps = {
    ...baseComponentProps,
    rowData: {
        type: Object,
        default: null
    },
    column: {
        type: Object,
        default: null
    },
    frozenRow: {
        type: Boolean,
        default: false
    },
    rowIndex: {
        type: Number,
        default: null
    },
    index: {
        type: Number,
        default: null
    },
    isRowExpanded: {
        type: Boolean,
        default: false
    },
    selected: {
        type: Boolean,
        default: false
    },
    editing: {
        type: Boolean,
        default: false
    },
    editingMeta: {
        type: Object,
        default: null
    },
    editMode: {
        type: String,
        default: null
    },
    virtualScrollerContentProps: {
        type: Object,
        default: null
    },
    ariaControls: {
        type: String,
        default: null
    },
    name: {
        type: String,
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
    editButtonProps: {
        type: Object,
        default: null
    }
};

export const bodyCellEmits = ['cell-edit-init', 'cell-edit-complete', 'cell-edit-cancel', 'row-edit-init', 'row-edit-save', 'row-edit-cancel', 'row-toggle', 'radio-change', 'checkbox-change', 'editing-meta-change'];
