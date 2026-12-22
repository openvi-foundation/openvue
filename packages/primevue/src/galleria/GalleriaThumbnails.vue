<template>
    <div :class="cx('thumbnails')" v-bind="ptm('thumbnails')">
        <div :class="cx('thumbnailContent')" v-bind="ptm('thumbnailContent')">
            <button
                v-if="showThumbnailNavigators"
                v-ripple
                :class="cx('thumbnailPrevButton')"
                :disabled="isNavBackwardDisabled"
                type="button"
                :aria-label="ariaPrevButtonLabel"
                @click="navBackward($event)"
                v-bind="{ ...prevButtonProps, ...ptm('thumbnailPrevButton') }"
                data-pc-group-section="thumbnailnavigator"
            >
                <component :is="templates.previousthumbnailicon || (isVertical ? 'ChevronUpIcon' : 'ChevronLeftIcon')" :class="cx('thumbnailPrevIcon')" v-bind="ptm('thumbnailPrevIcon')" />
            </button>
            <div :class="cx('thumbnailsViewport')" :style="{ height: isVertical ? contentHeight : '' }" v-bind="ptm('thumbnailsViewport')">
                <div
                    ref="itemsContainer"
                    :class="cx('thumbnailItems')"
                    role="tablist"
                    @transitionend="onTransitionEnd($event)"
                    @touchstart="onTouchStart($event)"
                    @touchmove="onTouchMove($event)"
                    @touchend="onTouchEnd($event)"
                    v-bind="ptm('thumbnailItems')"
                >
                    <div
                        v-for="(item, index) of value"
                        :key="`p-galleria-thumbnail-item-${index}`"
                        :class="cx('thumbnailItem', { index, activeIndex })"
                        role="tab"
                        :data-p-active="activeIndex === index"
                        :aria-selected="activeIndex === index"
                        :aria-controls="containerId + '_item_' + index"
                        @keydown="onThumbnailKeydown($event, index)"
                        v-bind="ptm('thumbnailItem')"
                        :data-p-galleria-thumbnail-item-current="activeIndex === index"
                        :data-p-galleria-thumbnail-item-active="isItemActive(index)"
                        :data-p-galleria-thumbnail-item-start="firstItemAciveIndex() === index"
                        :data-p-galleria-thumbnail-item-end="lastItemActiveIndex() === index"
                    >
                        <div
                            :class="cx('thumbnail')"
                            :tabindex="activeIndex === index ? '0' : '-1'"
                            :aria-label="ariaPageLabel(index + 1)"
                            :aria-current="activeIndex === index ? 'page' : undefined"
                            @click="onItemClick(index)"
                            v-bind="ptm('thumbnail')"
                        >
                            <component v-if="templates.thumbnail" :is="templates.thumbnail" :item="item" />
                        </div>
                    </div>
                </div>
            </div>
            <button
                v-if="showThumbnailNavigators"
                v-ripple
                :class="cx('thumbnailNextButton')"
                :disabled="isNavForwardDisabled"
                type="button"
                :aria-label="ariaNextButtonLabel"
                @click="navForward($event)"
                v-bind="{ ...nextButtonProps, ...ptm('thumbnailNextButton') }"
                data-pc-group-section="thumbnailnavigator"
            >
                <component :is="templates.nextthumbnailicon || (isVertical ? 'ChevronDownIcon' : 'ChevronRightIcon')" :class="cx('thumbnailNextIcon')" v-bind="ptm('thumbnailNextIcon')" />
            </button>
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
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { galleriaThumbnailsProps, galleriaThumbnailsEmits } from './BaseGalleriaThumbnails.js';

defineOptions({ name: 'GalleriaThumbnails', components: { ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, ChevronDownIcon } });

const props = defineProps(galleriaThumbnailsProps);
const $state = reactive({});
const emit = defineEmits(galleriaThumbnailsEmits);
const { cx, ptm, isUnstyled, getPrimeVue, register, finishSetup } = useComponent({ name: 'GalleriaThumbnails', props, state: $state, hostName: 'Galleria' });
Object.assign($state, {
    d_numVisible: props.numVisible,
    d_oldNumVisible: props.numVisible,
    d_activeIndex: props.activeIndex,
    d_oldActiveItemIndex: props.activeIndex,
    totalShiftedItems: 0,
    page: 0
});
const { d_numVisible, d_oldNumVisible, d_activeIndex, d_oldActiveItemIndex, totalShiftedItems, page } = toRefs($state);
const $refs = useTemplateRefs(['itemsContainer']);
const $fields = {
    startPos: undefined,
    thumbnailsStyle: undefined,
    sortedResponsiveOptions: undefined,
    documentResizeListener: undefined
};
const vRipple = toPlatformDirective(Ripple);

const ariaPrevButtonLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.prevPageLabel : undefined;
});
const ariaNextButtonLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.nextPageLabel : undefined;
});
const isNavBackwardDisabled = computed(() => {
    return (!props.circular && $state.d_activeIndex === 0) || props.value.length <= $state.d_numVisible;
});
const isNavForwardDisabled = computed(() => {
    return (!props.circular && $state.d_activeIndex === props.value.length - 1) || props.value.length <= $state.d_numVisible;
});

function step(dir) {
    let totalShiftedItems = $state.totalShiftedItems + dir;

    if (dir < 0 && -1 * totalShiftedItems + $state.d_numVisible > props.value.length - 1) {
        totalShiftedItems = $state.d_numVisible - props.value.length;
    } else if (dir > 0 && totalShiftedItems > 0) {
        totalShiftedItems = 0;
    }

    if (props.circular) {
        if (dir < 0 && props.value.length - 1 === $state.d_activeIndex) {
            totalShiftedItems = 0;
        } else if (dir > 0 && $state.d_activeIndex === 0) {
            totalShiftedItems = $state.d_numVisible - props.value.length;
        }
    }

    if ($refs.itemsContainer) {
        document.body.setAttribute('data-p-items-hidden', 'false');
        !isUnstyled.value && removeClass($refs.itemsContainer, 'p-items-hidden');
        $refs.itemsContainer.style.transform = props.isVertical ? `translate3d(0, ${totalShiftedItems * (100 / $state.d_numVisible)}%, 0)` : `translate3d(${totalShiftedItems * (100 / $state.d_numVisible)}%, 0, 0)`;
        $refs.itemsContainer.style.transition = 'transform 500ms ease 0s';
    }

    $state.totalShiftedItems = totalShiftedItems;
}

function stopSlideShow() {
    if (props.slideShowActive && stopSlideShow) {
        emit('stop-slideshow');
    }
}

function getMedianItemIndex() {
    let index = Math.floor($state.d_numVisible / 2);

    return $state.d_numVisible % 2 ? index : index - 1;
}

function navBackward(e) {
    stopSlideShow();

    let prevItemIndex = $state.d_activeIndex !== 0 ? $state.d_activeIndex - 1 : 0;
    let diff = prevItemIndex + $state.totalShiftedItems;

    if ($state.d_numVisible - diff - 1 > getMedianItemIndex() && (-1 * $state.totalShiftedItems !== 0 || props.circular)) {
        step(1);
    }

    let activeIndex = props.circular && $state.d_activeIndex === 0 ? props.value.length - 1 : prevItemIndex;

    emit('update:activeIndex', activeIndex);

    if (e.cancelable) {
        e.preventDefault();
    }
}

function navForward(e) {
    stopSlideShow();

    let nextItemIndex = $state.d_activeIndex === props.value.length - 1 ? props.value.length - 1 : $state.d_activeIndex + 1;

    if (nextItemIndex + $state.totalShiftedItems > getMedianItemIndex() && (-1 * $state.totalShiftedItems < getTotalPageNumber() - 1 || props.circular)) {
        step(-1);
    }

    let activeIndex = props.circular && props.value.length - 1 === $state.d_activeIndex ? 0 : nextItemIndex;

    emit('update:activeIndex', activeIndex);

    if (e.cancelable) {
        e.preventDefault();
    }
}

function onItemClick(index) {
    stopSlideShow();

    let selectedItemIndex = index;

    if (selectedItemIndex !== $state.d_activeIndex) {
        const diff = selectedItemIndex + $state.totalShiftedItems;
        let dir = 0;

        if (selectedItemIndex < $state.d_activeIndex) {
            dir = $state.d_numVisible - diff - 1 - getMedianItemIndex();

            if (dir > 0 && -1 * $state.totalShiftedItems !== 0) {
                step(dir);
            }
        } else {
            dir = getMedianItemIndex() - diff;

            if (dir < 0 && -1 * $state.totalShiftedItems < getTotalPageNumber() - 1) {
                step(dir);
            }
        }

        emit('update:activeIndex', selectedItemIndex);
    }
}

function onThumbnailKeydown(event, index) {
    if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
        onItemClick(index);
        event.preventDefault();
    }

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
    const indicators = find($refs.itemsContainer, '[data-pc-section="thumbnailitem"]');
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
    const indicators = find($refs.itemsContainer, '[data-pc-section="thumbnailitem"]');
    const activeIndex = findFocusedIndicatorIndex();

    changedFocusedIndicator(activeIndex, indicators.length - 1);
}

function onTabKey() {
    const indicators = [...find($refs.itemsContainer, '[data-pc-section="thumbnailitem"]')];
    const highlightedIndex = indicators.findIndex((ind) => getAttribute(ind, 'data-p-active') === true);

    const activeIndicator = findSingle($refs.itemsContainer, '[tabindex="0"]');

    const activeIndex = indicators.findIndex((ind) => ind === activeIndicator.parentElement);

    indicators[activeIndex].children[0].tabIndex = '-1';
    indicators[highlightedIndex].children[0].tabIndex = '0';
}

function findFocusedIndicatorIndex() {
    const indicators = [...find($refs.itemsContainer, '[data-pc-section="thumbnailitem"]')];
    const activeIndicator = findSingle($refs.itemsContainer, '[data-pc-section="thumbnailitem"] > [tabindex="0"]');

    return indicators.findIndex((ind) => ind === activeIndicator.parentElement);
}

function changedFocusedIndicator(prevInd, nextInd) {
    const indicators = find($refs.itemsContainer, '[data-pc-section="thumbnailitem"]');

    indicators[prevInd].children[0].tabIndex = '-1';
    indicators[nextInd].children[0].tabIndex = '0';
    indicators[nextInd].children[0].focus();
}

function onTransitionEnd(e) {
    if ($refs.itemsContainer && e.propertyName === 'transform') {
        document.body.setAttribute('data-p-items-hidden', 'true');
        !isUnstyled.value && addClass($refs.itemsContainer, 'p-items-hidden');
        $refs.itemsContainer.style.transition = '';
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
    if (e.cancelable) {
        e.preventDefault();
    }
}

function onTouchEnd(e) {
    let touchobj = e.changedTouches[0];

    if (props.isVertical) {
        changePageOnTouch(e, touchobj.pageY - $fields.startPos.y);
    } else {
        changePageOnTouch(e, touchobj.pageX - $fields.startPos.x);
    }
}

function changePageOnTouch(e, diff) {
    const touchThreshold = 10;

    if (Math.abs(diff) < touchThreshold) {
        // only a click/tap
        return;
    }
    if (diff < 0) {
        // left
        navForward(e);
    } else {
        // right
        navBackward(e);
    }
}

function getTotalPageNumber() {
    return props.value.length > $state.d_numVisible ? props.value.length - $state.d_numVisible + 1 : 0;
}

function createStyle() {
    if (!$fields.thumbnailsStyle) {
        $fields.thumbnailsStyle = document.createElement('style');
        $fields.thumbnailsStyle.type = 'text/css';
        setAttribute($fields.thumbnailsStyle, 'nonce', getPrimeVue()?.config?.csp?.nonce);
        document.body.appendChild($fields.thumbnailsStyle);
    }

    let innerHTML = `
                #${props.containerId} [data-pc-section="thumbnailitem"] {
                    flex: 1 0 ${100 / $state.d_numVisible}%
                }
            `;

    if (props.responsiveOptions && !isUnstyled.value) {
        $fields.sortedResponsiveOptions = [...props.responsiveOptions];
        const comparer = localeComparator();

        $fields.sortedResponsiveOptions.sort((data1, data2) => {
            const value1 = data1.breakpoint;
            const value2 = data2.breakpoint;

            return sort(value1, value2, -1, comparer);
        });

        for (let i = 0; i < $fields.sortedResponsiveOptions.length; i++) {
            let res = $fields.sortedResponsiveOptions[i];

            innerHTML += `
                        @media screen and (max-width: ${res.breakpoint}) {
                            #${props.containerId} .p-galleria-thumbnail-item {
                                flex: 1 0 ${100 / res.numVisible}%
                            }
                        }
                    `;
        }
    }

    $fields.thumbnailsStyle.innerHTML = innerHTML;
}

function calculatePosition() {
    if ($refs.itemsContainer && $fields.sortedResponsiveOptions) {
        let windowWidth = window.innerWidth;
        let matchedResponsiveData = {
            numVisible: props.numVisible
        };

        for (let i = 0; i < $fields.sortedResponsiveOptions.length; i++) {
            let res = $fields.sortedResponsiveOptions[i];

            if (parseInt(res.breakpoint, 10) >= windowWidth) {
                matchedResponsiveData = res;
            }
        }

        if ($state.d_numVisible !== matchedResponsiveData.numVisible) {
            $state.d_numVisible = matchedResponsiveData.numVisible;
        }
    }
}

function bindDocumentListeners() {
    if (!$fields.documentResizeListener) {
        $fields.documentResizeListener = () => {
            calculatePosition();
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

function firstItemAciveIndex() {
    return $state.totalShiftedItems * -1;
}

function lastItemActiveIndex() {
    return firstItemAciveIndex() + $state.d_numVisible - 1;
}

function isItemActive(index) {
    return firstItemAciveIndex() <= index && lastItemActiveIndex() >= index;
}

function ariaPageLabel(value) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.pageLabel.replace(/{page}/g, value) : undefined;
}

register({
    ariaPrevButtonLabel,
    ariaNextButtonLabel,
    isNavBackwardDisabled,
    isNavForwardDisabled,
    step,
    stopSlideShow,
    getMedianItemIndex,
    navBackward,
    navForward,
    onItemClick,
    onThumbnailKeydown,
    onRightKey,
    onLeftKey,
    onHomeKey,
    onEndKey,
    onTabKey,
    findFocusedIndicatorIndex,
    changedFocusedIndicator,
    onTransitionEnd,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    changePageOnTouch,
    getTotalPageNumber,
    createStyle,
    calculatePosition,
    bindDocumentListeners,
    unbindDocumentListeners,
    firstItemAciveIndex,
    lastItemActiveIndex,
    isItemActive,
    ariaPageLabel,
    $fields
});

watch(
    () => props.numVisible,
    (newValue, oldValue) => {
        $state.d_numVisible = newValue;
        $state.d_oldNumVisible = oldValue;
    }
);
watch(
    () => props.activeIndex,
    (newValue, oldValue) => {
        $state.d_activeIndex = newValue;
        $state.d_oldActiveItemIndex = oldValue;
    }
);

finishSetup();

onMounted(() => {
    createStyle();
    calculatePosition();

    if (props.responsiveOptions) {
        bindDocumentListeners();
    }
});
onUpdated(() => {
    let totalShiftedItems = $state.totalShiftedItems;

    if ($state.d_oldNumVisible !== $state.d_numVisible || $state.d_oldActiveItemIndex !== $state.d_activeIndex) {
        if ($state.d_activeIndex <= getMedianItemIndex()) {
            totalShiftedItems = 0;
        } else if (props.value.length - $state.d_numVisible + getMedianItemIndex() < $state.d_activeIndex) {
            totalShiftedItems = $state.d_numVisible - props.value.length;
        } else if (props.value.length - $state.d_numVisible < $state.d_activeIndex && $state.d_numVisible % 2 === 0) {
            totalShiftedItems = $state.d_activeIndex * -1 + getMedianItemIndex() + 1;
        } else {
            totalShiftedItems = $state.d_activeIndex * -1 + getMedianItemIndex();
        }

        if (totalShiftedItems !== $state.totalShiftedItems) {
            $state.totalShiftedItems = totalShiftedItems;
        }

        $refs.itemsContainer.style.transform = props.isVertical ? `translate3d(0, ${totalShiftedItems * (100 / $state.d_numVisible)}%, 0)` : `translate3d(${totalShiftedItems * (100 / $state.d_numVisible)}%, 0, 0)`;

        if ($state.d_oldActiveItemIndex !== $state.d_activeIndex) {
            document.body.setAttribute('data-p-items-hidden', 'false');
            !isUnstyled.value && removeClass($refs.itemsContainer, 'p-items-hidden');
            $refs.itemsContainer.style.transition = 'transform 500ms ease 0s';
        }

        $state.d_oldActiveItemIndex = $state.d_activeIndex;
        $state.d_oldNumVisible = $state.d_numVisible;
    }
});
onBeforeUnmount(() => {
    if (props.responsiveOptions) {
        unbindDocumentListeners();
    }

    if ($fields.thumbnailsStyle) {
        $fields.thumbnailsStyle.parentNode.removeChild($fields.thumbnailsStyle);
    }
});
</script>
