import { baseComponentProps } from '@openvue/core/usecomponent';

export const galleriaThumbnailsProps = {
    ...baseComponentProps,
    containerId: {
        type: String,
        default: null
    },
    value: {
        type: Array,
        default: null
    },
    numVisible: {
        type: Number,
        default: 3
    },
    activeIndex: {
        type: Number,
        default: 0
    },
    isVertical: {
        type: Boolean,
        default: false
    },
    slideShowActive: {
        type: Boolean,
        default: false
    },
    circular: {
        type: Boolean,
        default: false
    },
    responsiveOptions: {
        type: Array,
        default: null
    },
    contentHeight: {
        type: String,
        default: '300px'
    },
    showThumbnailNavigators: {
        type: Boolean,
        default: true
    },
    templates: {
        type: null,
        default: null
    },
    prevButtonProps: {
        type: null,
        default: null
    },
    nextButtonProps: {
        type: null,
        default: null
    }
};

export const galleriaThumbnailsEmits = ['stop-slideshow', 'update:activeIndex'];
