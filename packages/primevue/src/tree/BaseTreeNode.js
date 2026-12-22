import { baseComponentProps } from '@openvue/core/usecomponent';

export const treeNodeProps = {
    ...baseComponentProps,
    node: {
        type: null,
        default: null
    },
    parentNode: {
        type: null,
        default: null
    },
    rootNodes: {
        type: Object,
        default: null
    },
    expandedKeys: {
        type: null,
        default: null
    },
    loadingMode: {
        type: String,
        default: 'mask'
    },
    selectionKeys: {
        type: null,
        default: null
    },
    selectionMode: {
        type: String,
        default: null
    },
    templates: {
        type: null,
        default: null
    },
    level: {
        type: Number,
        default: null
    },
    draggableScope: {
        type: [String, Array],
        default: null
    },
    draggableNodes: {
        type: Boolean,
        default: null
    },
    droppableNodes: {
        type: Boolean,
        default: null
    },
    validateDrop: {
        type: Boolean,
        default: false
    },
    index: null
};

export const treeNodeEmits = ['node-toggle', 'node-click', 'checkbox-change', 'node-drop', 'value-change', 'node-dragenter', 'node-dragleave'];
