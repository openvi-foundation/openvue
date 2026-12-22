import { baseComponentProps } from '@openvue/core/usecomponent';

export const galleriaItemProps = {
    ...baseComponentProps,
    circular: {
        type: Boolean,
        default: false
    },
    activeIndex: {
        type: Number,
        default: 0
    },
    value: {
        type: Array,
        default: null
    },
    showItemNavigators: {
        type: Boolean,
        default: true
    },
    showIndicators: {
        type: Boolean,
        default: true
    },
    slideShowActive: {
        type: Boolean,
        default: true
    },
    changeItemOnIndicatorHover: {
        type: Boolean,
        default: true
    },
    autoPlay: {
        type: Boolean,
        default: false
    },
    templates: {
        type: null,
        default: null
    },
    id: {
        type: String,
        default: null
    }
};

export const galleriaItemEmits = ['start-slideshow', 'stop-slideshow', 'update:activeIndex'];
