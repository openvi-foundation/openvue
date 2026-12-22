<template>
    <template v-if="!disabled">
        <div :ref="elementRef" :class="containerClass" :tabindex="tabindex" :style="style" @scroll="onScroll" v-bind="ptmi('root')">
            <slot
                name="content"
                :styleClass="contentClass"
                :items="loadedItems"
                :getItemOptions="getOptions"
                :loading="d_loading"
                :getLoaderOptions="getLoaderOptions"
                :itemSize="itemSize"
                :rows="loadedRows"
                :columns="loadedColumns"
                :contentRef="contentRef"
                :spacerStyle="spacerStyle"
                :contentStyle="contentStyle"
                :vertical="isVertical()"
                :horizontal="isHorizontal()"
                :both="isBoth()"
            >
                <div :ref="contentRef" :class="contentClass" :style="contentStyle" v-bind="ptm('content')">
                    <template v-for="(item, index) of loadedItems" :key="index">
                        <slot name="item" :item="item" :options="getOptions(index)"></slot>
                    </template>
                </div>
            </slot>
            <div v-if="showSpacer" class="p-virtualscroller-spacer" :style="spacerStyle" v-bind="ptm('spacer')"></div>
            <div v-if="!loaderDisabled && showLoader && d_loading" :class="loaderClass" v-bind="ptm('loader')">
                <template v-if="$slots && $slots.loader">
                    <template v-for="(_, index) of loaderArr" :key="index">
                        <slot name="loader" :options="getLoaderOptions(index, isBoth() && { numCols: d_numItemsInViewport.cols })"></slot>
                    </template>
                </template>
                <slot name="loadingicon">
                    <SpinnerIcon spin class="p-virtualscroller-loading-icon" v-bind="ptm('loadingIcon')" />
                </slot>
            </div>
        </div>
    </template>
    <template v-else>
        <slot></slot>
        <slot name="content" :items="items" :rows="items" :columns="loadedColumns"></slot>
    </template>
</template>

<script setup>
import { findSingle, getHeight, getWidth, isVisible } from '@openuxkit/utils/dom';
import { useComponent } from '@openvue/core/usecomponent';
import SpinnerIcon from '@openvue/icons/spinner';
import VirtualScrollerStyle from 'openvue/virtualscroller/style';
import { computed, onBeforeMount, onMounted, onUnmounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { virtualScrollerProps, virtualScrollerEmits } from './BaseVirtualScroller.js';

defineOptions({ name: 'VirtualScroller', inheritAttrs: false, components: { SpinnerIcon } });

const props = defineProps(virtualScrollerProps);
const $state = reactive({});
const emit = defineEmits(virtualScrollerEmits);
const { ptm, ptmi, $slots, getConfig, register, finishSetup } = useComponent({ name: 'VirtualScroller', props, state: $state, style: VirtualScrollerStyle, provides: ['$pcVirtualScroller'] });
Object.assign(
    $state,
    (() => {
        const both = isBoth();

        return {
            first: both ? { rows: 0, cols: 0 } : 0,
            last: both ? { rows: 0, cols: 0 } : 0,
            page: both ? { rows: 0, cols: 0 } : 0,
            numItemsInViewport: both ? { rows: 0, cols: 0 } : 0,
            lastScrollPos: both ? { top: 0, left: 0 } : 0,
            d_numToleratedItems: props.numToleratedItems,
            d_loading: props.loading,
            loaderArr: [],
            spacerStyle: {},
            contentStyle: {},
            cumulativeSizes: null
        };
    })()
);
const { first, last, page, numItemsInViewport, lastScrollPos, d_numToleratedItems, d_loading, loaderArr, spacerStyle, contentStyle, cumulativeSizes } = toRefs($state);
const $fields = {
    element: undefined,
    content: undefined,
    scrollTimeout: undefined,
    resizeTimeout: undefined,
    defaultWidth: undefined,
    defaultHeight: undefined,
    defaultContentWidth: undefined,
    defaultContentHeight: undefined,
    isRangeChanged: undefined,
    lazyLoadState: undefined,
    resizeListener: undefined,
    resizeObserver: undefined,
    initialized: undefined,
    unwatchItems: null
};

const containerClass = computed(() => {
    return [
        'p-virtualscroller',
        props.class,
        {
            'p-virtualscroller-inline': props.inline,
            'p-virtualscroller-both p-both-scroll': isBoth(),
            'p-virtualscroller-horizontal p-horizontal-scroll': isHorizontal()
        }
    ];
});
const contentClass = computed(() => {
    return [
        'p-virtualscroller-content',
        {
            'p-virtualscroller-loading': $state.d_loading
        }
    ];
});
const loaderClass = computed(() => {
    return [
        'p-virtualscroller-loader',
        {
            'p-virtualscroller-loader-mask': !$slots.loader
        }
    ];
});
const variableLoadedRange = computed(() => {
    if (!props.items || $state.d_loading || !$state.cumulativeSizes) {
        return null;
    }

    const start = props.appendOnly ? 0 : $state.first;
    const items = [];
    const indexes = [];

    for (let index = start; index < $state.last; index++) {
        if ($state.cumulativeSizes[index + 1] > $state.cumulativeSizes[index]) {
            items.push(props.items[index]);
            indexes.push(index);
        }
    }

    return { items, indexes };
});
const loadedItems = computed(() => {
    if (props.items && !$state.d_loading) {
        if (isBoth()) return props.items.slice(props.appendOnly ? 0 : $state.first.rows, $state.last.rows).map((item) => (props.columns ? item : item.slice(props.appendOnly ? 0 : $state.first.cols, $state.last.cols)));
        else if (isHorizontal() && props.columns) return props.items;
        else if (variableLoadedRange.value) return variableLoadedRange.value.items;
        else return props.items.slice(props.appendOnly ? 0 : $state.first, $state.last);
    }

    return [];
});
const loadedRows = computed(() => {
    return $state.d_loading ? (props.loaderDisabled ? $state.loaderArr : []) : loadedItems.value;
});
const loadedColumns = computed(() => {
    if (props.columns) {
        const both = isBoth();
        const horizontal = isHorizontal();

        if (both || horizontal) {
            return $state.d_loading && props.loaderDisabled ? (both ? $state.loaderArr[0] : $state.loaderArr) : props.columns.slice(both ? $state.first.cols : $state.first, both ? $state.last.cols : $state.last);
        }
    }

    return props.columns;
});

function watchItems() {
    $fields.unwatchItems?.();

    // Fixed sizes do not depend on the contents of each item.
    const variable = typeof props.getItemSize === 'function';

    $fields.unwatchItems = watch(
        () => props.items,
        (items, previous) => {
            if (variable || !previous || previous.length !== (items?.length ?? 0)) onItemsChange();
        },
        { deep: variable }
    );
}

function onItemsChange() {
    init();
    calculateAutoSize();
}

function viewInit() {
    if (isVisible($fields.element)) {
        setContentEl($fields.content);
        init();
        calculateAutoSize();

        $fields.defaultWidth = getWidth($fields.element);
        $fields.defaultHeight = getHeight($fields.element);
        $fields.defaultContentWidth = getWidth($fields.content);
        $fields.defaultContentHeight = getHeight($fields.content);
        $fields.initialized = true;
    }

    if ($fields.element) {
        bindResizeListener();
    }
}

function init() {
    if (!props.disabled) {
        setSize();
        buildCumulativeSizes();
        calculateOptions();
        setSpacerSize();
        $state.cumulativeSizes && setContentPosition();
    }
}

function buildCumulativeSizes() {
    if (typeof props.getItemSize !== 'function' || isBoth() || isHorizontal()) {
        $state.cumulativeSizes = null;

        return;
    }

    const items = props.items || [];
    const sizes = new Array(items.length + 1);

    sizes[0] = 0;

    for (let i = 0; i < items.length; i++) {
        sizes[i + 1] = sizes[i] + props.getItemSize(i);
    }

    $state.cumulativeSizes = sizes;
}

function getItemOffset(index) {
    if ($state.cumulativeSizes) {
        const i = Math.max(0, Math.min(index, $state.cumulativeSizes.length - 1));

        return $state.cumulativeSizes[i];
    }

    return index * props.itemSize;
}

function getIndexAtOffset(offset) {
    if (!$state.cumulativeSizes) {
        return Math.floor(offset / (props.itemSize || offset));
    }

    const sizes = $state.cumulativeSizes;

    if (offset <= 0) return 0;

    const last = sizes.length - 1;

    if (offset >= sizes[last]) return Math.max(0, last - 1);

    let lo = 0;
    let hi = last;

    while (lo < hi) {
        const mid = (lo + hi) >>> 1;

        if (sizes[mid + 1] <= offset) lo = mid + 1;
        else hi = mid;
    }

    return lo;
}

function getLastByCumulative(first, numToleratedItems, numItemsInViewport) {
    if (!$state.cumulativeSizes) return getLast(first);

    const sizes = $state.cumulativeSizes;
    const contentPos = getContentPosition();
    const contentHeight = $fields.element ? $fields.element.offsetHeight - contentPos.top : 0;
    const startOffset = sizes[Math.min(first, sizes.length - 1)];
    const target = startOffset + contentHeight + 2 * numToleratedItems * (props.itemSize || 0);

    if (sizes[sizes.length - 1] === startOffset) {
        return getLast(first + numItemsInViewport + (first < numToleratedItems ? 2 : 3) * numToleratedItems);
    }

    let lo = first;
    let hi = sizes.length - 1;

    while (lo < hi) {
        const mid = (lo + hi) >>> 1;

        if (sizes[mid] < target) lo = mid + 1;
        else hi = mid;
    }

    return lo;
}

function isVertical() {
    return props.orientation === 'vertical';
}

function isHorizontal() {
    return props.orientation === 'horizontal';
}

function isBoth() {
    return props.orientation === 'both';
}

function scrollTo(options) {
    $fields.element && $fields.element.scrollTo(options);
}

function scrollToIndex(index, behavior = 'auto') {
    const both = isBoth();
    const horizontal = isHorizontal();
    const valid = both ? index.every((i) => i > -1) : index > -1;

    if (valid) {
        const first = $state.first;
        const { scrollTop = 0, scrollLeft = 0 } = $fields.element;
        const { numToleratedItems } = calculateNumItems();
        const contentPos = getContentPosition();
        const itemSize = props.itemSize;
        const calculateFirst = (_index = 0, _numT) => (_index <= _numT ? 0 : _index);
        const calculateCoord = (_first, _size, _cpos) => _first * _size + _cpos;
        const localScrollTo = (left = 0, top = 0) => scrollTo({ left, top, behavior });
        let newFirst = both ? { rows: 0, cols: 0 } : 0;
        let isRangeChanged = false,
            isScrollChanged = false;

        if (both) {
            newFirst = { rows: calculateFirst(index[0], numToleratedItems[0]), cols: calculateFirst(index[1], numToleratedItems[1]) };
            localScrollTo(calculateCoord(newFirst.cols, itemSize[1], contentPos.left), calculateCoord(newFirst.rows, itemSize[0], contentPos.top));
            isScrollChanged = $state.lastScrollPos.top !== scrollTop || $state.lastScrollPos.left !== scrollLeft;
            isRangeChanged = newFirst.rows !== first.rows || newFirst.cols !== first.cols;
        } else {
            newFirst = calculateFirst(index, numToleratedItems);

            if (horizontal) {
                localScrollTo(calculateCoord(newFirst, itemSize, contentPos.left), scrollTop);
            } else if ($state.cumulativeSizes) {
                localScrollTo(scrollLeft, getItemOffset(newFirst) + contentPos.top);
            } else {
                localScrollTo(scrollLeft, calculateCoord(newFirst, itemSize, contentPos.top));
            }

            isScrollChanged = $state.lastScrollPos !== (horizontal ? scrollLeft : scrollTop);
            isRangeChanged = newFirst !== first;
        }

        $fields.isRangeChanged = isRangeChanged;
        isScrollChanged && ($state.first = newFirst);
    }
}

function scrollInView(index, to, behavior = 'auto') {
    if (to) {
        const both = isBoth();
        const horizontal = isHorizontal();
        const valid = both ? index.every((i) => i > -1) : index > -1;

        if (valid) {
            const { first, viewport } = getRenderedRange();
            const localScrollTo = (left = 0, top = 0) => scrollTo({ left, top, behavior });
            const isToStart = to === 'to-start';
            const isToEnd = to === 'to-end';

            if (isToStart) {
                if (both) {
                    if (viewport.first.rows - first.rows > index[0]) {
                        localScrollTo(viewport.first.cols * props.itemSize[1], (viewport.first.rows - 1) * props.itemSize[0]);
                    } else if (viewport.first.cols - first.cols > index[1]) {
                        localScrollTo((viewport.first.cols - 1) * props.itemSize[1], viewport.first.rows * props.itemSize[0]);
                    }
                } else {
                    if (viewport.first - first > index) {
                        const target = viewport.first - 1;
                        const pos = !horizontal && $state.cumulativeSizes ? getItemOffset(target) : target * props.itemSize;

                        horizontal ? localScrollTo(pos, 0) : localScrollTo(0, pos);
                    }
                }
            } else if (isToEnd) {
                if (both) {
                    if (viewport.last.rows - first.rows <= index[0] + 1) {
                        localScrollTo(viewport.first.cols * props.itemSize[1], (viewport.first.rows + 1) * props.itemSize[0]);
                    } else if (viewport.last.cols - first.cols <= index[1] + 1) {
                        localScrollTo((viewport.first.cols + 1) * props.itemSize[1], viewport.first.rows * props.itemSize[0]);
                    }
                } else {
                    if (viewport.last - first <= index + 1) {
                        const target = viewport.first + 1;
                        const pos = !horizontal && $state.cumulativeSizes ? getItemOffset(target) : target * props.itemSize;

                        horizontal ? localScrollTo(pos, 0) : localScrollTo(0, pos);
                    }
                }
            }
        }
    } else {
        scrollToIndex(index, behavior);
    }
}

function getRenderedRange() {
    const calculateFirstInViewport = (_pos, _size) => Math.floor(_pos / (_size || _pos));

    let firstInViewport = $state.first;
    let lastInViewport = 0;

    if ($fields.element) {
        const both = isBoth();
        const horizontal = isHorizontal();
        const { scrollTop, scrollLeft } = $fields.element;

        if (both) {
            firstInViewport = { rows: calculateFirstInViewport(scrollTop, props.itemSize[0]), cols: calculateFirstInViewport(scrollLeft, props.itemSize[1]) };
            lastInViewport = { rows: firstInViewport.rows + $state.numItemsInViewport.rows, cols: firstInViewport.cols + $state.numItemsInViewport.cols };
        } else {
            const scrollPos = horizontal ? scrollLeft : scrollTop;

            firstInViewport = !horizontal && $state.cumulativeSizes ? getIndexAtOffset(scrollPos) : calculateFirstInViewport(scrollPos, props.itemSize);
            lastInViewport = firstInViewport + $state.numItemsInViewport;
        }
    }

    return {
        first: $state.first,
        last: $state.last,
        viewport: {
            first: firstInViewport,
            last: lastInViewport
        }
    };
}

function calculateNumItems() {
    const both = isBoth();
    const horizontal = isHorizontal();
    const itemSize = props.itemSize;
    const contentPos = getContentPosition();
    const contentWidth = $fields.element ? $fields.element.offsetWidth - contentPos.left : 0;
    const contentHeight = $fields.element ? $fields.element.offsetHeight - contentPos.top : 0;
    const calculateNumItemsInViewport = (_contentSize, _itemSize) => Math.ceil(_contentSize / (_itemSize || _contentSize));
    const calculateNumToleratedItems = (_numItems) => Math.ceil(_numItems / 2);
    const numItemsInViewport = both ? { rows: calculateNumItemsInViewport(contentHeight, itemSize[0]), cols: calculateNumItemsInViewport(contentWidth, itemSize[1]) } : calculateNumItemsInViewport(horizontal ? contentWidth : contentHeight, itemSize);

    const numToleratedItems = $state.d_numToleratedItems || (both ? [calculateNumToleratedItems(numItemsInViewport.rows), calculateNumToleratedItems(numItemsInViewport.cols)] : calculateNumToleratedItems(numItemsInViewport));

    return { numItemsInViewport, numToleratedItems };
}

function calculateOptions() {
    const both = isBoth();
    const horizontal = isHorizontal();
    const first = $state.first;
    const { numItemsInViewport, numToleratedItems } = calculateNumItems();
    const calculateLast = (_first, _num, _numT, _isCols = false) => getLast(_first + _num + (_first < _numT ? 2 : 3) * _numT, _isCols);
    let last;

    if (both) {
        last = { rows: calculateLast(first.rows, numItemsInViewport.rows, numToleratedItems[0]), cols: calculateLast(first.cols, numItemsInViewport.cols, numToleratedItems[1], true) };
    } else if (!horizontal && $state.cumulativeSizes) {
        last = getLastByCumulative(first, numToleratedItems, numItemsInViewport);
    } else {
        last = calculateLast(first, numItemsInViewport, numToleratedItems);
    }

    $state.last = last;
    $state.numItemsInViewport = numItemsInViewport;
    $state.d_numToleratedItems = numToleratedItems;
    emit('update:numToleratedItems', $state.d_numToleratedItems);

    if (props.showLoader) {
        $state.loaderArr = both ? Array.from({ length: numItemsInViewport.rows }).map(() => Array.from({ length: numItemsInViewport.cols })) : Array.from({ length: numItemsInViewport });
    }

    if (props.lazy) {
        Promise.resolve().then(() => {
            $fields.lazyLoadState = {
                first: props.step ? (both ? { rows: 0, cols: first.cols } : 0) : first,
                last: Math.min(props.step ? props.step : last, props.items?.length || 0)
            };

            emit('lazy-load', $fields.lazyLoadState);
        });
    }
}

function calculateAutoSize() {
    if (props.autoSize && !$state.d_loading) {
        Promise.resolve().then(() => {
            if ($fields.content) {
                const both = isBoth();
                const horizontal = isHorizontal();
                const vertical = isVertical();

                $fields.content.style.minHeight = $fields.content.style.minWidth = 'auto';
                $fields.content.style.position = 'relative';
                $fields.element.style.contain = 'none';

                /*const [contentWidth, contentHeight] = [getWidth(this.content), getHeight(this.content)];

                        contentWidth !== this.defaultContentWidth && (this.element.style.width = '');
                        contentHeight !== this.defaultContentHeight && (this.element.style.height = '');*/

                const [width, height] = [getWidth($fields.element), getHeight($fields.element)];

                (both || horizontal) && ($fields.element.style.width = width < $fields.defaultWidth ? width + 'px' : props.scrollWidth || $fields.defaultWidth + 'px');
                (both || vertical) && ($fields.element.style.height = height < $fields.defaultHeight ? height + 'px' : props.scrollHeight || $fields.defaultHeight + 'px');

                $fields.content.style.minHeight = $fields.content.style.minWidth = '';
                $fields.content.style.position = '';
                $fields.element.style.contain = '';
            }
        });
    }
}

function getLast(last = 0, isCols) {
    return props.items ? Math.min(isCols ? (props.columns || props.items[0])?.length || 0 : props.items?.length || 0, last) : 0;
}

function getContentPosition() {
    if ($fields.content) {
        const style = getComputedStyle($fields.content);
        const left = parseFloat(style.paddingLeft) + Math.max(parseFloat(style.left) || 0, 0);
        const right = parseFloat(style.paddingRight) + Math.max(parseFloat(style.right) || 0, 0);
        const top = parseFloat(style.paddingTop) + Math.max(parseFloat(style.top) || 0, 0);
        const bottom = parseFloat(style.paddingBottom) + Math.max(parseFloat(style.bottom) || 0, 0);

        return { left, right, top, bottom, x: left + right, y: top + bottom };
    }

    return { left: 0, right: 0, top: 0, bottom: 0, x: 0, y: 0 };
}

function setSize() {
    if ($fields.element) {
        const both = isBoth();
        const horizontal = isHorizontal();
        const parentElement = $fields.element.parentElement;
        const width = props.scrollWidth || `${$fields.element.offsetWidth || parentElement.offsetWidth}px`;
        const height = props.scrollHeight || `${$fields.element.offsetHeight || parentElement.offsetHeight}px`;
        const setProp = (_name, _value) => ($fields.element.style[_name] = _value);

        if (both || horizontal) {
            setProp('height', height);
            setProp('width', width);
        } else {
            setProp('height', height);
        }
    }
}

function setSpacerSize() {
    const items = props.items;

    if (items) {
        const both = isBoth();
        const horizontal = isHorizontal();
        const contentPos = getContentPosition();
        const setProp = (_name, _value, _size, _cpos = 0) => ($state.spacerStyle = { ...$state.spacerStyle, ...{ [`${_name}`]: (_value || []).length * _size + _cpos + 'px' } });
        const setVerticalSize = (_cpos = 0) => ($state.spacerStyle = { ...$state.spacerStyle, height: $state.cumulativeSizes[$state.cumulativeSizes.length - 1] + _cpos + 'px' });

        if (both) {
            setProp('height', items, props.itemSize[0], contentPos.y);
            setProp('width', props.columns || items[1], props.itemSize[1], contentPos.x);
        } else if (horizontal) {
            setProp('width', props.columns || items, props.itemSize, contentPos.x);
        } else if ($state.cumulativeSizes) {
            setVerticalSize(contentPos.y);
        } else {
            setProp('height', items, props.itemSize, contentPos.y);
        }
    }
}

function setContentPosition(pos) {
    if ($fields.content && !props.appendOnly) {
        const both = isBoth();
        const horizontal = isHorizontal();
        const first = pos ? pos.first : $state.first;
        const calculateTranslateVal = (_first, _size) => _first * _size;
        const setTransform = (_x = 0, _y = 0) => ($state.contentStyle = { ...$state.contentStyle, ...{ transform: `translate3d(${_x}px, ${_y}px, 0)` } });

        if (both) {
            setTransform(calculateTranslateVal(first.cols, props.itemSize[1]), calculateTranslateVal(first.rows, props.itemSize[0]));
        } else if (horizontal) {
            setTransform(calculateTranslateVal(first, props.itemSize), 0);
        } else {
            setTransform(0, $state.cumulativeSizes ? getItemOffset(first) : calculateTranslateVal(first, props.itemSize));
        }
    }
}

function onScrollPositionChange(event) {
    const target = event.target;
    const both = isBoth();
    const horizontal = isHorizontal();
    const contentPos = getContentPosition();
    const calculateScrollPos = (_pos, _cpos) => (_pos ? (_pos > _cpos ? _pos - _cpos : _pos) : 0);
    const calculateCurrentIndex = (_pos, _size) => Math.floor(_pos / (_size || _pos));

    const calculateTriggerIndex = (_currentIndex, _first, _last, _num, _numT, _isScrollDownOrRight) => {
        return _currentIndex <= _numT ? _numT : _isScrollDownOrRight ? _last - _num - _numT : _first + _numT - 1;
    };

    const calculateFirst = (_currentIndex, _triggerIndex, _first, _last, _num, _numT, _isScrollDownOrRight, _isCols) => {
        if (_currentIndex <= _numT) return 0;
        const firstValue = Math.max(0, _isScrollDownOrRight ? (_currentIndex < _triggerIndex ? _first : _currentIndex - _numT) : _currentIndex > _triggerIndex ? _first : _currentIndex - 2 * _numT);
        const maxFirst = getLast(firstValue, _isCols);
        if (firstValue > maxFirst) return maxFirst - _num;
        else return firstValue;
    };

    const calculateLast = (_currentIndex, _first, _last, _num, _numT, _isCols) => {
        let lastValue = _first + _num + 2 * _numT;

        if (_currentIndex >= _numT) {
            lastValue += _numT + 1;
        }

        return getLast(lastValue, _isCols);
    };

    const scrollTop = calculateScrollPos(target.scrollTop, contentPos.top);
    const scrollLeft = calculateScrollPos(target.scrollLeft, contentPos.left);

    let newFirst = both ? { rows: 0, cols: 0 } : 0;
    let newLast = $state.last;
    let isRangeChanged = false;
    let newScrollPos = $state.lastScrollPos;

    if (both) {
        const isScrollDown = $state.lastScrollPos.top <= scrollTop;
        const isScrollRight = $state.lastScrollPos.left <= scrollLeft;

        if (!props.appendOnly || (props.appendOnly && (isScrollDown || isScrollRight))) {
            const currentIndex = { rows: calculateCurrentIndex(scrollTop, props.itemSize[0]), cols: calculateCurrentIndex(scrollLeft, props.itemSize[1]) };
            const triggerIndex = {
                rows: calculateTriggerIndex(currentIndex.rows, $state.first.rows, $state.last.rows, $state.numItemsInViewport.rows, $state.d_numToleratedItems[0], isScrollDown),
                cols: calculateTriggerIndex(currentIndex.cols, $state.first.cols, $state.last.cols, $state.numItemsInViewport.cols, $state.d_numToleratedItems[1], isScrollRight)
            };

            newFirst = {
                rows: calculateFirst(currentIndex.rows, triggerIndex.rows, $state.first.rows, $state.last.rows, $state.numItemsInViewport.rows, $state.d_numToleratedItems[0], isScrollDown),
                cols: calculateFirst(currentIndex.cols, triggerIndex.cols, $state.first.cols, $state.last.cols, $state.numItemsInViewport.cols, $state.d_numToleratedItems[1], isScrollRight, true)
            };
            newLast = {
                rows: calculateLast(currentIndex.rows, newFirst.rows, $state.last.rows, $state.numItemsInViewport.rows, $state.d_numToleratedItems[0]),
                cols: calculateLast(currentIndex.cols, newFirst.cols, $state.last.cols, $state.numItemsInViewport.cols, $state.d_numToleratedItems[1], true)
            };

            isRangeChanged = newFirst.rows !== $state.first.rows || newLast.rows !== $state.last.rows || newFirst.cols !== $state.first.cols || newLast.cols !== $state.last.cols || $fields.isRangeChanged;
            newScrollPos = { top: scrollTop, left: scrollLeft };
        }
    } else {
        const scrollPos = horizontal ? scrollLeft : scrollTop;
        const isScrollDownOrRight = $state.lastScrollPos <= scrollPos;

        if (!props.appendOnly || (props.appendOnly && isScrollDownOrRight)) {
            const currentIndex = !horizontal && $state.cumulativeSizes ? getIndexAtOffset(scrollPos) : calculateCurrentIndex(scrollPos, props.itemSize);
            const triggerIndex = calculateTriggerIndex(currentIndex, $state.first, $state.last, $state.numItemsInViewport, $state.d_numToleratedItems, isScrollDownOrRight);

            newFirst = calculateFirst(currentIndex, triggerIndex, $state.first, $state.last, $state.numItemsInViewport, $state.d_numToleratedItems, isScrollDownOrRight);
            newLast =
                !horizontal && $state.cumulativeSizes ? getLastByCumulative(newFirst, $state.d_numToleratedItems, $state.numItemsInViewport) : calculateLast(currentIndex, newFirst, $state.last, $state.numItemsInViewport, $state.d_numToleratedItems);
            isRangeChanged = newFirst !== $state.first || newLast !== $state.last || $fields.isRangeChanged;
            newScrollPos = scrollPos;
        }
    }

    return {
        first: newFirst,
        last: newLast,
        isRangeChanged,
        scrollPos: newScrollPos
    };
}

function onScrollChange(event) {
    const { first, last, isRangeChanged, scrollPos } = onScrollPositionChange(event);

    if (isRangeChanged) {
        const newState = { first, last };

        setContentPosition(newState);

        $state.first = first;
        $state.last = last;
        $state.lastScrollPos = scrollPos;

        emit('scroll-index-change', newState);

        if (props.lazy && isPageChanged(first)) {
            const lazyLoadState = {
                first: props.step ? Math.min(getPageByFirst(first) * props.step, (props.items?.length || 0) - props.step) : first,
                last: Math.min(props.step ? (getPageByFirst(first) + 1) * props.step : last, props.items?.length || 0)
            };
            const isLazyStateChanged = $fields.lazyLoadState.first !== lazyLoadState.first || $fields.lazyLoadState.last !== lazyLoadState.last;

            isLazyStateChanged && emit('lazy-load', lazyLoadState);
            $fields.lazyLoadState = lazyLoadState;
        }
    }
}

function onScroll(event) {
    emit('scroll', event);

    if (props.delay) {
        if ($fields.scrollTimeout) {
            clearTimeout($fields.scrollTimeout);
        }

        if (isPageChanged()) {
            if (!$state.d_loading && props.showLoader) {
                const { isRangeChanged } = onScrollPositionChange(event);
                const changed = isRangeChanged || (props.step ? isPageChanged() : false);

                changed && ($state.d_loading = true);
            }

            $fields.scrollTimeout = setTimeout(() => {
                onScrollChange(event);

                if ($state.d_loading && props.showLoader && (!props.lazy || props.loading === undefined)) {
                    $state.d_loading = false;
                    $state.page = getPageByFirst();
                }
            }, props.delay);
        }
    } else {
        onScrollChange(event);
    }
}

function onResize() {
    if ($fields.resizeTimeout) {
        clearTimeout($fields.resizeTimeout);
    }

    $fields.resizeTimeout = setTimeout(() => {
        if (isVisible($fields.element)) {
            const both = isBoth();
            const vertical = isVertical();
            const horizontal = isHorizontal();
            const [width, height] = [getWidth($fields.element), getHeight($fields.element)];
            const [isDiffWidth, isDiffHeight] = [width !== $fields.defaultWidth, height !== $fields.defaultHeight];
            const reinit = both ? isDiffWidth || isDiffHeight : horizontal ? isDiffWidth : vertical ? isDiffHeight : false;

            if (reinit) {
                $state.d_numToleratedItems = props.numToleratedItems;
                $fields.defaultWidth = width;
                $fields.defaultHeight = height;
                $fields.defaultContentWidth = getWidth($fields.content);
                $fields.defaultContentHeight = getHeight($fields.content);

                init();
            }
        }
    }, props.resizeDelay);
}

function bindResizeListener() {
    if (!$fields.resizeListener) {
        $fields.resizeListener = onResize;

        window.addEventListener('resize', $fields.resizeListener);
        window.addEventListener('orientationchange', $fields.resizeListener);

        $fields.resizeObserver = new ResizeObserver(() => {
            onResize();
        });
        $fields.resizeObserver.observe($fields.element);
    }
}

function unbindResizeListener() {
    if ($fields.resizeListener) {
        window.removeEventListener('resize', $fields.resizeListener);
        window.removeEventListener('orientationchange', $fields.resizeListener);
        $fields.resizeListener = null;
    }

    if ($fields.resizeObserver) {
        $fields.resizeObserver.disconnect();
        $fields.resizeObserver = null;
    }
}

function getOptions(renderedIndex) {
    const count = (props.items || []).length;
    let index = isBoth() ? $state.first.rows + renderedIndex : $state.first + renderedIndex;

    if (!isBoth() && variableLoadedRange.value) {
        index = variableLoadedRange.value.indexes[renderedIndex];
    }

    return {
        index,
        count,
        first: index === 0,
        last: index === count - 1,
        even: index % 2 === 0,
        odd: index % 2 !== 0
    };
}

function getLoaderOptions(index, extOptions) {
    let count = $state.loaderArr.length;

    return {
        index,
        count,
        first: index === 0,
        last: index === count - 1,
        even: index % 2 === 0,
        odd: index % 2 !== 0,
        ...extOptions
    };
}

function getPageByFirst(first) {
    return Math.floor(((first ?? $state.first) + $state.d_numToleratedItems * 4) / (props.step || 1));
}

function isPageChanged(first) {
    return props.step && !props.lazy ? $state.page !== getPageByFirst(first ?? $state.first) : true;
}

function setContentEl(el) {
    $fields.content = el || $fields.content || findSingle($fields.element, '[data-pc-section="content"]');
}

function elementRef(el) {
    $fields.element = el;
}

function contentRef(el) {
    $fields.content = el;
}

register({
    containerClass,
    contentClass,
    loaderClass,
    variableLoadedRange,
    loadedItems,
    loadedRows,
    loadedColumns,
    watchItems,
    onItemsChange,
    viewInit,
    init,
    buildCumulativeSizes,
    getItemOffset,
    getIndexAtOffset,
    getLastByCumulative,
    isVertical,
    isHorizontal,
    isBoth,
    scrollTo,
    scrollToIndex,
    scrollInView,
    getRenderedRange,
    calculateNumItems,
    calculateOptions,
    calculateAutoSize,
    getLast,
    getContentPosition,
    setSize,
    setSpacerSize,
    setContentPosition,
    onScrollPositionChange,
    onScrollChange,
    onScroll,
    onResize,
    bindResizeListener,
    unbindResizeListener,
    getOptions,
    getLoaderOptions,
    getPageByFirst,
    isPageChanged,
    setContentEl,
    elementRef,
    contentRef,
    $fields
});

watch(
    () => props.numToleratedItems,
    (newValue) => {
        $state.d_numToleratedItems = newValue;
    }
);
watch(
    () => props.loading,
    (newValue, oldValue) => {
        if (props.lazy && newValue !== oldValue && newValue !== $state.d_loading) {
            $state.d_loading = newValue;
        }
    }
);
watchItems();
watch(
    () => props.itemSize,
    () => {
        init();
        calculateAutoSize();
    }
);
watch(
    () => props.getItemSize,
    (newValue, oldValue) => {
        if (typeof newValue !== typeof oldValue) watchItems();
        onItemsChange();
    }
);
watch(
    () => props.orientation,
    () => {
        $state.lastScrollPos = isBoth() ? { top: 0, left: 0 } : 0;
    }
);
watch(
    () => props.scrollHeight,
    () => {
        init();
        calculateAutoSize();
    }
);
watch(
    () => props.scrollWidth,
    () => {
        init();
        calculateAutoSize();
    }
);

finishSetup();

onBeforeMount(() => {
    VirtualScrollerStyle.loadCSS({ nonce: getConfig()?.csp?.nonce });
});
onMounted(() => {
    viewInit();

    $state.lastScrollPos = isBoth() ? { top: 0, left: 0 } : 0;
    $fields.lazyLoadState = $fields.lazyLoadState || {};
});
onUpdated(() => {
    !$fields.initialized && viewInit();
});
onUnmounted(() => {
    $fields.unwatchItems?.();
    clearTimeout($fields.scrollTimeout);
    clearTimeout($fields.resizeTimeout);
    unbindResizeListener();

    $fields.initialized = false;
});
defineExpose({ scrollTo, scrollToIndex, scrollInView, getRenderedRange });
</script>
