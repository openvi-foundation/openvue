import { baseComponentProps } from '@openvue/core/usecomponent';

export const paginatorProps = {
    ...baseComponentProps,
    totalRecords: {
        type: Number,
        default: 0
    },
    rows: {
        type: Number,
        default: 0
    },
    first: {
        type: Number,
        default: 0
    },
    pageLinkSize: {
        type: Number,
        default: 5
    },
    rowsPerPageOptions: {
        type: Array,
        default: null
    },
    template: {
        type: [Object, String],
        default: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown'
    },
    currentPageReportTemplate: {
        type: null,
        default: '({currentPage} of {totalPages})'
    },
    alwaysShow: {
        type: Boolean,
        default: true
    }
};

export const paginatorEmits = ['update:first', 'update:rows', 'page'];
