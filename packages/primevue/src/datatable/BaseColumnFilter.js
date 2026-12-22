import { baseComponentProps } from '@openvue/core/usecomponent';

export const columnFilterProps = {
    ...baseComponentProps,
    field: {
        type: String,
        default: null
    },
    type: {
        type: String,
        default: 'text'
    },
    display: {
        type: String,
        default: null
    },
    showMenu: {
        type: Boolean,
        default: true
    },
    matchMode: {
        type: String,
        default: null
    },
    showOperator: {
        type: Boolean,
        default: true
    },
    showClearButton: {
        type: Boolean,
        default: true
    },
    showApplyButton: {
        type: Boolean,
        default: true
    },
    showMatchModes: {
        type: Boolean,
        default: true
    },
    showAddButton: {
        type: Boolean,
        default: true
    },
    matchModeOptions: {
        type: Array,
        default: null
    },
    maxConstraints: {
        type: Number,
        default: 2
    },
    filterElement: {
        type: Function,
        default: null
    },
    filterHeaderTemplate: {
        type: Function,
        default: null
    },
    filterFooterTemplate: {
        type: Function,
        default: null
    },
    filterClearTemplate: {
        type: Function,
        default: null
    },
    filterApplyTemplate: {
        type: Function,
        default: null
    },
    filterIconTemplate: {
        type: Function,
        default: null
    },
    filterAddIconTemplate: {
        type: Function,
        default: null
    },
    filterRemoveIconTemplate: {
        type: Function,
        default: null
    },
    filterClearIconTemplate: {
        type: Function,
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
    filterMenuClass: {
        type: String,
        default: null
    },
    filterMenuStyle: {
        type: null,
        default: null
    },
    filterInputProps: {
        type: null,
        default: null
    },
    filterButtonProps: {
        type: null,
        default: null
    },
    column: null
};

export const columnFilterEmits = ['filter-change', 'filter-apply', 'operator-change', 'matchmode-change', 'constraint-add', 'constraint-remove', 'filter-clear', 'apply-click'];
