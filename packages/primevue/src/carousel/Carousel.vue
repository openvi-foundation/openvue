<template>
    <div :class="cx('root')" role="region" v-bind="ptmi('root')">
        <div v-if="$slots.header" :class="cx('header')" v-bind="ptm('header')">
            <slot name="header"></slot>
        </div>
        <div v-if="!empty" :class="[cx('contentContainer'), containerClass]" v-bind="ptm('contentContainer')">
            <div :class="[cx('content'), contentClass]" :aria-live="allowAutoplay ? 'polite' : 'off'" v-bind="ptm('content')">
                <Button
                    v-if="showNavigators"
                    :class="cx('pcPrevButton')"
                    :disabled="backwardIsDisabled"
                    :aria-label="ariaPrevButtonLabel"
                    :unstyled="unstyled"
                    @click="navBackward"
                    v-bind="prevButtonProps"
                    :pt="ptm('pcPrevButton')"
                    data-pc-group-section="navigator"
                >
                    <template #icon="slotProps">
                        <slot name="previcon">
                            <component :is="isVertical() ? 'ChevronUpIcon' : 'ChevronLeftIcon'" :class="slotProps.icon" v-bind="ptm('pcPrevButton')['icon']" />
                        </slot>
                    </template>
                </Button>
                <div :class="cx('viewport')" :style="[{ height: isVertical() ? verticalViewPortHeight : 'auto' }]" @touchend="onTouchEnd" @touchstart="onTouchStart" @touchmove="onTouchMove" v-bind="ptm('viewport')">
                    <div ref="itemsContainer" :class="cx('itemList')" @transitionend="onTransitionEnd" v-bind="ptm('itemList')">
                        <template v-if="isCircular()">
                            <div
                                v-for="(item, index) of value.slice(-1 * d_numVisible)"
                                :key="index + '_scloned'"
                                :class="cx('itemClone', { index, value, totalShiftedItems, d_numVisible })"
                                v-bind="ptm('itemClone')"
                                :data-p-carousel-item-active="totalShiftedItems * -1 === value.length + d_numVisible"
                                :data-p-carousel-item-start="index === 0"
                                :data-p-carousel-item-end="value.slice(-1 * d_numVisible).length - 1 === index"
                            >
                                <slot name="item" :data="item" :index="index"></slot>
                            </div>
                        </template>
                        <div
                            v-for="(item, index) of value"
                            :key="index"
                            :class="cx('item', { index })"
                            role="group"
                            :aria-hidden="firstIndex() > index || lastIndex() < index ? true : undefined"
                            :aria-label="ariaSlideNumber(index)"
                            :aria-roledescription="ariaSlideLabel"
                            v-bind="getItemPTOptions('item', index)"
                            :data-p-carousel-item-active="firstIndex() <= index && lastIndex() >= index"
                            :data-p-carousel-item-start="firstIndex() === index"
                            :data-p-carousel-item-end="lastIndex() === index"
                        >
                            <slot name="item" :data="item" :index="index"></slot>
                        </div>
                        <template v-if="isCircular()">
                            <div v-for="(item, index) of value.slice(0, d_numVisible)" :key="index + '_fcloned'" :class="cx('itemClone', { index, value, totalShiftedItems, d_numVisible })" v-bind="ptm('itemClone')">
                                <slot name="item" :data="item" :index="index"></slot>
                            </div>
                        </template>
                    </div>
                </div>
                <Button
                    v-if="showNavigators"
                    :class="cx('pcNextButton')"
                    :disabled="forwardIsDisabled"
                    :aria-label="ariaNextButtonLabel"
                    :unstyled="unstyled"
                    @click="navForward"
                    v-bind="nextButtonProps"
                    :pt="ptm('pcNextButton')"
                    data-pc-group-section="navigator"
                >
                    <template #icon="slotProps">
                        <slot name="nexticon">
                            <component :is="isVertical() ? 'ChevronDownIcon' : 'ChevronRightIcon'" :class="slotProps.class" v-bind="ptm('pcNextButton')['icon']" />
                        </slot>
                    </template>
                </Button>
            </div>
            <ul v-if="totalIndicators >= 0 && showIndicators" ref="indicatorContent" :class="[cx('indicatorList'), indicatorsContentClass]" @keydown="onIndicatorKeydown" v-bind="ptm('indicatorList')">
                <li v-for="(indicator, i) of totalIndicators" :key="'p-carousel-indicator-' + i.toString()" :class="cx('indicator', { index: i })" v-bind="getIndicatorPTOptions('indicator', i)" :data-p-active="d_page === i">
                    <button
                        :class="cx('indicatorButton')"
                        type="button"
                        :tabindex="d_page === i ? '0' : '-1'"
                        :aria-label="ariaPageLabel(i + 1)"
                        :aria-current="d_page === i ? 'page' : undefined"
                        @click="onIndicatorClick($event, i)"
                        v-bind="getIndicatorPTOptions('indicatorButton', i)"
                    />
                </li>
            </ul>
        </div>
        <slot v-else name="empty">
            {{ emptyMessageText }}
        </slot>
        <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
            <slot name="footer"></slot>
        </div>
    </div>
</template>

<script setup>
import { addClass, find, findSingle, getAttribute, removeClass, setAttribute } from '@openuxkit/utils/dom';
import { localeComparator, sort } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronLeftIcon from '@openvue/icons/chevronleft';
import ChevronRightIcon from '@openvue/icons/chevronright';
import ChevronUpIcon from '@openvue/icons/chevronup';
import Button from 'openvue/button';
import CarouselStyle from 'openvue/carousel/style';
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { carouselProps, carouselEmits } from './BaseCarousel.js';

defineOptions({ name: 'Carousel', inheritAttrs: false, components: { Button, ChevronRightIcon, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon } });

const props = defineProps(carouselProps);
const $state = reactive({});
const emit = defineEmits(carouselEmits);
const { cx, ptm, ptmi, isUnstyled, $attrSelector, getPrimeVue, register, finishSetup } = useComponent({ name: 'Carousel', props, state: $state, style: CarouselStyle, provides: ['$pcCarousel'] });
Object.assign($state, {
    remainingItems: 0,
    d_numVisible: props.numVisible,
    d_numScroll: props.numScroll,
    d_oldNumScroll: 0,
    d_oldNumVisible: 0,
    d_oldValue: null,
    d_page: props.page,
    totalShiftedItems: props.page * props.numScroll * -1,
    allowAutoplay: !!props.autoplayInterval,
    d_circular: props.circular || undefined,
    swipeThreshold: 20
});
const { remainingItems, d_numVisible, d_numScroll, d_oldNumScroll, d_oldNumVisible, d_oldValue, d_page, totalShiftedItems, allowAutoplay, d_circular, swipeThreshold } = toRefs($state);
const $refs = useTemplateRefs(['itemsContainer', 'indicatorContent']);
const $fields = {
    isRemainingItemsAdded: undefined,
    startPos: undefined,
    documentResizeListener: undefined,
    interval: undefined,
    carouselStyle: undefined
};
const vRipple = toPlatformDirective(Ripple);

const totalIndicators = computed(() => {
    return props.value ? Math.max(Math.ceil((props.value.length - $state.d_numVisible) / $state.d_numScroll) + 1, 0) : 0;
});
const backwardIsDisabled = computed(() => {
    return props.value && (!props.circular || props.value.length < $state.d_numVisible) && $state.d_page === 0;
});
const forwardIsDisabled = computed(() => {
    return props.value && (!props.circular || props.value.length < $state.d_numVisible) && ($state.d_page === totalIndicators.value - 1 || totalIndicators.value === 0);
});
const ariaSlideLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.slide : undefined;
});
const ariaPrevButtonLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.prevPageLabel : undefined;
});
const ariaNextButtonLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.nextPageLabel : undefined;
});
const empty = computed(() => {
    return !props.value || props.value.length === 0;
});
const emptyMessageText = computed(() => {
    return getPrimeVue().config?.locale?.emptyMessage || '';
});

function getIndicatorPTOptions(key, index) {
    return ptm(key, {
        context: {
            highlighted: index === $state.d_page
        }
    });
}

function getItemPTOptions(key, index) {
    return ptm(key, {
        context: {
            index,
            active: firstIndex() <= index && lastIndex() >= index,
            start: firstIndex() === index,
            end: lastIndex() === index
        }
    });
}

function step(dir, page) {
    let totalShiftedItems = $state.totalShiftedItems;
    const localIsCircular = isCircular();

    if (page != null) {
        totalShiftedItems = $state.d_numScroll * page * -1;

        if (localIsCircular) {
            totalShiftedItems -= $state.d_numVisible;
        }

        $fields.isRemainingItemsAdded = false;
    } else {
        totalShiftedItems += $state.d_numScroll * dir;

        if ($fields.isRemainingItemsAdded) {
            totalShiftedItems += $state.remainingItems - $state.d_numScroll * dir;
            $fields.isRemainingItemsAdded = false;
        }

        let originalShiftedItems = localIsCircular ? totalShiftedItems + $state.d_numVisible : totalShiftedItems;

        page = Math.abs(Math.floor(originalShiftedItems / $state.d_numScroll));
    }

    if (localIsCircular && $state.d_page === totalIndicators.value - 1 && dir === -1) {
        totalShiftedItems = -1 * (props.value.length + $state.d_numVisible);
        page = 0;
    } else if (localIsCircular && $state.d_page === 0 && dir === 1) {
        totalShiftedItems = 0;
        page = totalIndicators.value - 1;
    } else if (page === totalIndicators.value - 1 && $state.remainingItems > 0) {
        totalShiftedItems += $state.remainingItems * -1 - $state.d_numScroll * dir;
        $fields.isRemainingItemsAdded = true;
    }

    if ($refs.itemsContainer) {
        !isUnstyled.value && removeClass($refs.itemsContainer, 'p-items-hidden');
        $refs.itemsContainer.style.transform = isVertical() ? `translate3d(0, ${totalShiftedItems * (100 / $state.d_numVisible)}%, 0)` : `translate3d(${totalShiftedItems * (100 / $state.d_numVisible)}%, 0, 0)`;
        $refs.itemsContainer.style.transition = 'transform 500ms ease 0s';
    }

    $state.totalShiftedItems = totalShiftedItems;

    emit('update:page', page);
    $state.d_page = page;
}

function calculatePosition() {
    if ($refs.itemsContainer && props.responsiveOptions) {
        let windowWidth = window.innerWidth;
        let matchedResponsiveOptionsData = {
            numVisible: props.numVisible,
            numScroll: props.numScroll
        };

        for (let i = 0; i < props.responsiveOptions.length; i++) {
            let res = props.responsiveOptions[i];

            if (parseInt(res.breakpoint, 10) >= windowWidth) {
                matchedResponsiveOptionsData = res;
            }
        }

        if ($state.d_numScroll !== matchedResponsiveOptionsData.numScroll) {
            let page = $state.d_page;

            page = parseInt((page * $state.d_numScroll) / matchedResponsiveOptionsData.numScroll);

            $state.totalShiftedItems = matchedResponsiveOptionsData.numScroll * page * -1;

            if (isCircular()) {
                $state.totalShiftedItems -= matchedResponsiveOptionsData.numVisible;
            }

            $state.d_numScroll = matchedResponsiveOptionsData.numScroll;

            emit('update:page', page);
            $state.d_page = page;
        }

        if ($state.d_numVisible !== matchedResponsiveOptionsData.numVisible) {
            $state.d_numVisible = matchedResponsiveOptionsData.numVisible;
        }
    }
}

function navBackward(e, index) {
    if ($state.d_circular || $state.d_page !== 0) {
        step(1, index);
    }

    $state.allowAutoplay = false;

    if (e?.cancelable) {
        e.preventDefault();
    }
}

function navForward(e, index) {
    if ($state.d_circular || $state.d_page < totalIndicators.value - 1) {
        step(-1, index);
    }

    $state.allowAutoplay = false;

    if (e?.cancelable) {
        e.preventDefault();
    }
}

function onIndicatorClick(e, index) {
    let page = $state.d_page;

    if (index > page) {
        navForward(e, index);
    } else if (index < page) {
        navBackward(e, index);
    }
}

function onTransitionEnd() {
    if ($refs.itemsContainer) {
        !isUnstyled.value && addClass($refs.itemsContainer, 'p-items-hidden');
        $refs.itemsContainer.style.transition = '';

        if (($state.d_page === 0 || $state.d_page === totalIndicators.value - 1) && isCircular()) {
            $refs.itemsContainer.style.transform = isVertical() ? `translate3d(0, ${$state.totalShiftedItems * (100 / $state.d_numVisible)}%, 0)` : `translate3d(${$state.totalShiftedItems * (100 / $state.d_numVisible)}%, 0, 0)`;
        }
    }
}

function onTouchStart(e) {
    let touchobj = e.changedTouches[0];

    $fields.startPos = {
        x: touchobj.pageX,
        y: touchobj.pageY
    };
}

function onTouchMove(e) {
    const touchobj = e.changedTouches[0];
    const diff = isVertical() ? touchobj.pageY - $fields.startPos.y : touchobj.pageX - $fields.startPos.x;

    if (Math.abs(diff) > $state.swipeThreshold && e.cancelable) {
        e.preventDefault();
    }
}

function onTouchEnd(e) {
    let touchobj = e.changedTouches[0];

    if (isVertical()) {
        changePageOnTouch(e, touchobj.pageY - $fields.startPos.y);
    } else {
        changePageOnTouch(e, touchobj.pageX - $fields.startPos.x);
    }
}

function changePageOnTouch(e, diff) {
    if (Math.abs(diff) > $state.swipeThreshold) {
        if (diff < 0) {
            // left
            navForward(e);
        } else {
            // right
            navBackward(e);
        }
    }
}

function onIndicatorKeydown(event) {
    switch (event.code) {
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

        case 'ArrowUp':
        case 'ArrowDown':
        case 'PageUp':
        case 'PageDown':
            event.preventDefault();
            break;

        case 'Tab':
            onTabKey();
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

    const activeIndicator = findSingle($refs.indicatorContent, '[data-pc-section="indicator"] > button[tabindex="0"]');
    const activeIndex = indicators.findIndex((ind) => ind === activeIndicator.parentElement);

    indicators[activeIndex].children[0].tabIndex = '-1';
    indicators[highlightedIndex].children[0].tabIndex = '0';
}

function findFocusedIndicatorIndex() {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];
    const activeIndicator = findSingle($refs.indicatorContent, '[data-pc-section="indicator"] > button[tabindex="0"]');

    return indicators.findIndex((ind) => ind === activeIndicator.parentElement);
}

function changedFocusedIndicator(prevInd, nextInd) {
    const indicators = [...find($refs.indicatorContent, '[data-pc-section="indicator"]')];

    indicators[prevInd].children[0].tabIndex = '-1';
    indicators[nextInd].children[0].tabIndex = '0';
    indicators[nextInd].children[0].focus();
}

function bindDocumentListeners() {
    if (!$fields.documentResizeListener) {
        $fields.documentResizeListener = (e) => {
            calculatePosition(e);
        };

        window.addEventListener('resize', $fields.documentResizeListener);
    }
}

function unbindDocumentListeners() {
    if ($fields.documentResizeListener) {
        window.removeEventListener('resize', $fields.documentResizeListener);
        $fields.documentResizeListener = null;
    }
}

function startAutoplay() {
    $fields.interval = setInterval(() => {
        if ($state.d_page === totalIndicators.value - 1) {
            step(-1, 0);
        } else {
            step(-1, $state.d_page + 1);
        }
    }, props.autoplayInterval);
}

function stopAutoplay() {
    if ($fields.interval) {
        clearInterval($fields.interval);
    }
}

function createStyle() {
    if (!$fields.carouselStyle) {
        $fields.carouselStyle = document.createElement('style');
        $fields.carouselStyle.type = 'text/css';
        setAttribute($fields.carouselStyle, 'nonce', getPrimeVue()?.config?.csp?.nonce);
        document.body.appendChild($fields.carouselStyle);
    }

    let innerHTML = `
                .p-carousel[${$attrSelector}] .p-carousel-item {
                    flex: 1 0 ${100 / $state.d_numVisible}%
                }
            `;

    if (props.responsiveOptions && !isUnstyled.value) {
        let _responsiveOptions = [...props.responsiveOptions];
        const comparer = localeComparator();

        _responsiveOptions.sort((data1, data2) => {
            const value1 = data1.breakpoint;
            const value2 = data2.breakpoint;

            return sort(value1, value2, -1, comparer);
        });

        for (let i = 0; i < _responsiveOptions.length; i++) {
            let res = _responsiveOptions[i];

            innerHTML += `
                        @media screen and (max-width: ${res.breakpoint}) {
                            .p-carousel[${$attrSelector}] .p-carousel-item {
                                flex: 1 0 ${100 / res.numVisible}%
                            }
                        }
                    `;
        }
    }

    $fields.carouselStyle.innerHTML = innerHTML;
}

function isVertical() {
    return props.orientation === 'vertical';
}

function hasValidItemCount() {
    return props.value && props.value.length > $state.d_numVisible;
}

function isCircular() {
    return hasValidItemCount() && $state.d_circular;
}

function isAutoplay() {
    return hasValidItemCount() && props.autoplayInterval && $state.allowAutoplay;
}

function firstIndex() {
    return isCircular() ? -1 * ($state.totalShiftedItems + $state.d_numVisible) : $state.totalShiftedItems * -1;
}

function lastIndex() {
    return firstIndex() + $state.d_numVisible - 1;
}

function ariaSlideNumber(value) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.slideNumber.replace(/{slideNumber}/g, value) : undefined;
}

function ariaPageLabel(value) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.pageLabel.replace(/{page}/g, value) : undefined;
}

register({
    totalIndicators,
    backwardIsDisabled,
    forwardIsDisabled,
    ariaSlideLabel,
    ariaPrevButtonLabel,
    ariaNextButtonLabel,
    empty,
    emptyMessageText,
    getIndicatorPTOptions,
    getItemPTOptions,
    step,
    calculatePosition,
    navBackward,
    navForward,
    onIndicatorClick,
    onTransitionEnd,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    changePageOnTouch,
    onIndicatorKeydown,
    onRightKey,
    onLeftKey,
    onHomeKey,
    onEndKey,
    onTabKey,
    findFocusedIndicatorIndex,
    changedFocusedIndicator,
    bindDocumentListeners,
    unbindDocumentListeners,
    startAutoplay,
    stopAutoplay,
    createStyle,
    isVertical,
    hasValidItemCount,
    isCircular,
    isAutoplay,
    firstIndex,
    lastIndex,
    ariaSlideNumber,
    ariaPageLabel,
    $fields
});

watch(
    () => props.page,
    (newValue) => {
        if (newValue > $state.d_page) {
            navForward({}, newValue);
        } else if (newValue < $state.d_page) {
            navBackward({}, newValue);
        }

        $state.d_page = newValue;
    }
);
watch(
    () => props.circular,
    (newValue) => {
        $state.d_circular = newValue;
    }
);
watch(
    () => props.numVisible,
    (newValue, oldValue) => {
        $state.d_numVisible = newValue;
        $state.d_oldNumVisible = oldValue;
    }
);
watch(
    () => props.numScroll,
    (newValue, oldValue) => {
        $state.d_oldNumScroll = oldValue;
        $state.d_numScroll = newValue;
    }
);
watch(
    () => props.value,
    (oldValue) => {
        $state.d_oldValue = oldValue;
    }
);

finishSetup();

onMounted(() => {
    let stateChanged = false;

    createStyle();
    calculatePosition();

    if (props.responsiveOptions) {
        bindDocumentListeners();
    }

    if (isCircular()) {
        let totalShiftedItems = $state.totalShiftedItems;

        if ($state.d_page === 0) {
            totalShiftedItems = -1 * $state.d_numVisible;
        } else if (totalShiftedItems === 0) {
            totalShiftedItems = -1 * props.value.length;

            if ($state.remainingItems > 0) {
                $fields.isRemainingItemsAdded = true;
            }
        }

        if (totalShiftedItems !== $state.totalShiftedItems) {
            $state.totalShiftedItems = totalShiftedItems;

            stateChanged = true;
        }
    }

    if (!stateChanged && isAutoplay()) {
        startAutoplay();
    }
});
onUpdated(() => {
    if (!empty.value) {
        const localIsCircular = isCircular();
        let stateChanged = false;
        let totalShiftedItems = $state.totalShiftedItems;

        if (props.autoplayInterval) {
            stopAutoplay();
        }

        if ($state.d_oldNumScroll !== $state.d_numScroll || $state.d_oldNumVisible !== $state.d_numVisible || $state.d_oldValue.length !== props.value.length) {
            $state.remainingItems = (props.value.length - $state.d_numVisible) % $state.d_numScroll;

            let page = $state.d_page;

            if (totalIndicators.value !== 0 && page >= totalIndicators.value) {
                page = totalIndicators.value - 1;
                emit('update:page', page);
                $state.d_page = page;
                stateChanged = true;
            }

            totalShiftedItems = page * $state.d_numScroll * -1;

            if (localIsCircular) {
                totalShiftedItems -= $state.d_numVisible;
            }

            if (page === totalIndicators.value - 1 && $state.remainingItems > 0) {
                totalShiftedItems += -1 * $state.remainingItems + $state.d_numScroll;
                $fields.isRemainingItemsAdded = true;
            } else {
                $fields.isRemainingItemsAdded = false;
            }

            if (totalShiftedItems !== $state.totalShiftedItems) {
                $state.totalShiftedItems = totalShiftedItems;
                stateChanged = true;
            }

            $state.d_oldNumScroll = $state.d_numScroll;
            $state.d_oldNumVisible = $state.d_numVisible;
            $state.d_oldValue = props.value;
            $refs.itemsContainer.style.transform = isVertical() ? `translate3d(0, ${totalShiftedItems * (100 / $state.d_numVisible)}%, 0)` : `translate3d(${totalShiftedItems * (100 / $state.d_numVisible)}%, 0, 0)`;
        }

        if (localIsCircular) {
            if ($state.d_page === 0) {
                totalShiftedItems = -1 * $state.d_numVisible;
            } else if (totalShiftedItems === 0) {
                totalShiftedItems = -1 * props.value.length;

                if ($state.remainingItems > 0) {
                    $fields.isRemainingItemsAdded = true;
                }
            }

            if (totalShiftedItems !== $state.totalShiftedItems) {
                $state.totalShiftedItems = totalShiftedItems;

                stateChanged = true;
            }
        }

        if (!stateChanged && isAutoplay()) {
            startAutoplay();
        }
    }
});
onBeforeUnmount(() => {
    if (props.responsiveOptions) {
        unbindDocumentListeners();
    }

    if (props.autoplayInterval) {
        stopAutoplay();
    }
});

defineExpose({ navForward, navBackward });
</script>
