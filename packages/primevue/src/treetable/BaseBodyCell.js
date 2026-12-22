import { baseComponentProps } from '@openvue/core/usecomponent';

export const bodyCellProps = {
    ...baseComponentProps,
    node: {
        type: Object,
        default: null
    },
    column: {
        type: Object,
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
    leaf: {
        type: Boolean,
        default: false
    },
    expanded: {
        type: Boolean,
        default: false
    },
    selectionMode: {
        type: String,
        default: null
    },
    checked: {
        type: Boolean,
        default: false
    },
    partialChecked: {
        type: Boolean,
        default: false
    },
    templates: {
        type: Object,
        default: null
    },
    index: {
        type: Number,
        default: null
    },
    loadingMode: {
        type: String,
        default: 'mask'
    }
};

export const bodyCellEmits = ['node-toggle', 'checkbox-toggle'];
