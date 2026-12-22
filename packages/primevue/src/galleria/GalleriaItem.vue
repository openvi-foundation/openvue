<template>
    <div :class="cx('itemsContainer')" v-bind="ptm('itemsContainer')">
        <div :class="cx('items')" v-bind="ptm('items')">
            <button v-if="showItemNavigators" v-ripple type="button" :class="cx('prevButton')" @click="navBackward($event)" :disabled="isNavBackwardDisabled" v-bind="ptm('prevButton')" data-pc-group-section="itemnavigator">
                <component :is="templates.previousitemicon || 'ChevronLeftIcon'" :class="cx('prevIcon')" v-bind="ptm('prevIcon')" />
            </button>
            <div :id="id + '_item_' + activeIndex" :class="cx('item')" role="group" :aria-label="ariaSlideNumber(activeIndex + 1)" :aria-roledescription="ariaSlideLabel" v-bind="ptm('item')">
                <component v-if="templates.item" :is="templates.item" :item="activeItem" />
            </div>
            <button v-if="showItemNavigators" v-ripple type="button" :class="cx('nextButton')" @click="navForward($event)" :disabled="isNavForwardDisabled" v-bind="ptm('nextButton')" data-pc-group-section="itemnavigator">
                <component :is="templates.nextitemicon || 'ChevronRightIcon'" :class="cx('nextIcon')" v-bind="ptm('nextIcon')" />
            </button>
            <div v-if="templates['caption']" :class="cx('caption')" v-bind="ptm('caption')">
                <component v-if="templates.caption" :is="templates.caption" :item="activeItem" />
            </div>
        </div>
        <ul v-if="showIndicators" ref="indicatorContent" :class="cx('indicatorList')" v-bind="ptm('indicatorList')">
            <li
                v-for="(item, index) of value"
                :key="`p-galleria-indicator-${index}`"
                :class="cx('indicator', { index })"
                :aria-label="ariaPageLabel(index + 1)"
                :aria-selected="activeIndex === index"
                :aria-controls="id + '_item_' + index"
                @click="onIndicatorClick(index)"
                @mouseenter="onIndicatorMouseEnter(index)"
                @keydown="onIndicatorKeyDown($event, index)"
                v-bind="ptm('indicator', getIndicatorPTOptions(index))"
                :data-p-active="isIndicatorItemActive(index)"
            >
                <button v-if="!templates['indicator']" type="button" :tabindex="activeIndex === index ? '0' : '-1'" :class="cx('indicatorButton')" v-bind="ptm('indicatorButton', getIndicatorPTOptions(index))"></button>
                <component v-if="templates.indicator" :is="templates.indicator" :index="index" :activeIndex="activeIndex" :tabindex="activeIndex === index ? '0' : '-1'" />
            </li>
        </ul>
    </div>
</template>

<script setup>
import { find, findSingle, getAttribute } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ChevronLeftIcon from '@openvue/icons/chevronleft';
import ChevronRightIcon from '@openvue/icons/chevronright';
import Ripple from 'openvue/ripple';
import { computed, onMounted } from 'vue';
import { galleriaItemProps, galleriaItemEmits } from './BaseGalleriaItem.js';

defineOptions({ name: 'GalleriaItem', components: { ChevronLeftIcon, ChevronRightIcon } });

const props = defineProps(galleriaItemProps);
const emit = defineEmits(galleriaItemEmits);
const { cx, ptm, getPrimeVue, finishSetup } = useComponent({ name: 'GalleriaItem', props, hostName: 'Galleria' });
const $refs = useTemplateRefs(['indicatorContent']);
const vRipple = toPlatformDirective(Ripple);

const activeItem = computed(() => {
    return props.value[props.activeIndex];
});
const ariaSlideLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.slide : undefined;
});
const isNavBackwardDisabled = computed(() => {
    return !props.circular && props.activeIndex === 0;
});
const isNavForwardDisabled = computed(() => {
    return !props.circular && props.activeIndex === props.value.length - 1;
});

function getIndicatorPTOptions(index) {
    return {
        context: {
            highlighted: props.activeIndex === index
        }
    };
}

function next() {
    let nextItemIndex = props.activeIndex + 1;
    let activeIndex = props.circular && props.value.length - 1 === props.activeIndex ? 0 : nextItemIndex;

    emit('update:activeIndex', activeIndex);
}

function prev() {
    let prevItemIndex = props.activeIndex !== 0 ? props.activeIndex - 1 : 0;
    let activeIndex = props.circular && props.activeIndex === 0 ? props.value.length - 1 : prevItemIndex;

    emit('update:activeIndex', activeIndex);
}

function stopSlideShow() {
    if (props.slideShowActive && stopSlideShow) {
        emit('stop-slideshow');
    }
}

function navBackward(e) {
    stopSlideShow();
    prev();

    if (e && e.cancelable) {
        e.preventDefault();
    }
}

function navForward(e) {
    stopSlideShow();
    next();

    if (e && e.cancelable) {
        e.preventDefault();
    }
}

function onIndicatorClick(index) {
    stopSlideShow();
    emit('update:activeIndex', index);
}

function onIndicatorMouseEnter(index) {
    if (props.changeItemOnIndicatorHover) {
        stopSlideShow();

        emit('update:activeIndex', index);
    }
}

function onIndicatorKeyDown(event, index) {
    switch (event.code) {
        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            stopSlideShow();

            emit('update:activeIndex', index);
            event.preventDefault();
            break;

        case 'ArrowRight':
            onRightKey();
            break;

        case 'ArrowLeft':
            onLeftKey();
            break;

        case 'Home':
            onHomeKey();
            event.preventDefault();
            break;

        case 'End':
            onEndKey();
            event.preventDefault();
            break;

        case 'Tab':
            onTabKey();
            break;

        case 'ArrowDown':
        case 'ArrowUp':
        case 'PageUp':
        case 'PageDown':
            event.preventDefault();
            break;

        default:
            break;
    }
}

function onRightKey() {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];
    const activeIndex = findFocusedIndicatorIndex();

    changedFocusedIndicator(activeIndex, activeIndex + 1 === indicators.length ? indicators.length - 1 : activeIndex + 1);
}

function onLeftKey() {
    const activeIndex = findFocusedIndicatorIndex();

    changedFocusedIndicator(activeIndex, activeIndex - 1 <= 0 ? 0 : activeIndex - 1);
}

function onHomeKey() {
    const activeIndex = findFocusedIndicatorIndex();

    changedFocusedIndicator(activeIndex, 0);
}

function onEndKey() {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];
    const activeIndex = findFocusedIndicatorIndex();

    changedFocusedIndicator(activeIndex, indicators.length - 1);
}

function onTabKey() {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];
    const highlightedIndex = indicators.findIndex((ind) => getAttribute(ind, 'data-p-active') === true);

    const activeIndicator = findSingle($refs.indicatorContent, '[data-pc-section="indicator"] > [tabindex="0"]');
    const activeIndex = indicators.findIndex((ind) => ind === activeIndicator.parentElement);

    indicators[activeIndex].children[0].tabIndex = '-1';
    indicators[highlightedIndex].children[0].tabIndex = '0';
}

function findFocusedIndicatorIndex() {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];
    const activeIndicator = findSingle($refs.indicatorContent, '[data-pc-section="indicator"] > [tabindex="0"]');

    return indicators.findIndex((ind) => ind === activeIndicator.parentElement);
}

function changedFocusedIndicator(prevInd, nextInd) {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];

    indicators[prevInd].children[0].tabIndex = '-1';
    indicators[nextInd].children[0].tabIndex = '0';
    indicators[nextInd].children[0].focus();
}

function isIndicatorItemActive(index) {
    return props.activeIndex === index;
}

function ariaSlideNumber(value) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.slideNumber.replace(/{slideNumber}/g, value) : undefined;
}

function ariaPageLabel(value) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.pageLabel.replace(/{page}/g, value) : undefined;
}

finishSetup({
    activeItem,
    ariaSlideLabel,
    isNavBackwardDisabled,
    isNavForwardDisabled,
    getIndicatorPTOptions,
    next,
    prev,
    stopSlideShow,
    navBackward,
    navForward,
    onIndicatorClick,
    onIndicatorMouseEnter,
    onIndicatorKeyDown,
    onRightKey,
    onLeftKey,
    onHomeKey,
    onEndKey,
    onTabKey,
    findFocusedIndicatorIndex,
    changedFocusedIndicator,
    isIndicatorItemActive,
    ariaSlideNumber,
    ariaPageLabel
});

onMounted(() => {
    if (props.autoPlay) {
        emit('start-slideshow');
    }
});
</script>
