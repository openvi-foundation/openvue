import { baseComponentProps } from '@openvue/core/usecomponent';

export const currentPageReportProps = {
    ...baseComponentProps,
    pageCount: {
        type: Number,
        default: 0
    },
    currentPage: {
        type: Number,
        default: 0
    },
    page: {
        type: Number,
        default: 0
    },
    first: {
        type: Number,
        default: 0
    },
    rows: {
        type: Number,
        default: 0
    },
    totalRecords: {
        type: Number,
        default: 0
    },
    template: {
        type: String,
        default: '({currentPage} of {totalPages})'
    }
};
