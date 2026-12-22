import { baseComponentProps } from '@openvue/core/usecomponent';

export const carouselProps = {
    ...baseComponentProps,
    value: null,
    page: {
        type: Number,
        default: 0
    },
    numVisible: {
        type: Number,
        default: 1
    },
    numScroll: {
        type: Number,
        default: 1
    },
    responsiveOptions: Array,
    orientation: {
        type: String,
        default: 'horizontal'
    },
    verticalViewPortHeight: {
        type: String,
        default: '300px'
    },
    contentClass: String,
    containerClass: String,
    indicatorsContentClass: String,
    circular: {
        type: Boolean,
        default: false
    },
    autoplayInterval: {
        type: Number,
        default: 0
    },
    showNavigators: {
        type: Boolean,
        default: true
    },
    showIndicators: {
        type: Boolean,
        default: true
    },
    prevButtonProps: {
        type: Object,
        default: () => {
            return { severity: 'secondary', text: true, rounded: true };
        }
    },
    nextButtonProps: {
        type: Object,
        default: () => {
            return { severity: 'secondary', text: true, rounded: true };
        }
    }
};

export const carouselEmits = ['update:page'];
