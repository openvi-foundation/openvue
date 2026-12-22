import { baseComponentProps } from '@openvue/core/usecomponent';

export const treeTableRowProps = {
    ...baseComponentProps,
    node: {
        type: null,
        default: null
    },
    dataKey: {
        type: [String, Function],
        default: 'key'
    },
    parentNode: {
        type: null,
        default: null
    },
    columns: {
        type: null,
        default: null
    },
    expandedKeys: {
        type: null,
        default: null
    },
    selectionKeys: {
        type: null,
        default: null
    },
    selectionMode: {
        type: String,
        default: null
    },
    level: {
        type: Number,
        default: 0
    },
    indentation: {
        type: Number,
        default: 1
    },
    tabindex: {
        type: Number,
        default: -1
    },
    ariaSetSize: {
        type: Number,
        default: null
    },
    ariaPosInset: {
        type: Number,
        default: null
    },
    loadingMode: {
        type: String,
        default: 'mask'
    },
    templates: {
        type: Object,
        default: null
    },
    contextMenu: {
        type: Boolean,
        default: false
    },
    contextMenuSelection: {
        type: Object,
        default: null
    }
};

export const treeTableRowEmits = ['node-click', 'node-toggle', 'checkbox-change', 'nodeClick', 'nodeToggle', 'checkboxChange', 'row-rightclick', 'rowRightclick'];
