<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <div :class="cx('contentContainer')" v-bind="ptm('contentContainer')">
            <div ref="content" :id="contentId" :class="cx('content')" @scroll="onScroll" @mouseenter="moveBar" v-bind="ptm('content')">
                <slot></slot>
            </div>
        </div>
        <div
            ref="xBar"
            :class="cx('barx')"
            tabindex="0"
            role="scrollbar"
            aria-orientation="horizontal"
            :aria-controls="contentId"
            :aria-valuenow="lastScrollLeft"
            @mousedown="onXBarMouseDown"
            @keydown="onKeyDown($event)"
            @keyup="onKeyUp"
            @focus="onFocus"
            @blur="onBlur"
            v-bind="ptm('barx')"
            data-pc-group-section="bar"
        ></div>
        <div
            ref="yBar"
            :class="cx('bary')"
            tabindex="0"
            role="scrollbar"
            aria-orientation="vertical"
            :aria-controls="contentId"
            :aria-valuenow="lastScrollTop"
            @mousedown="onYBarMouseDown"
            @keydown="onKeyDown($event)"
            @keyup="onKeyUp"
            @focus="onFocus"
            v-bind="ptm('bary')"
            data-pc-group-section="bar"
        ></div>
    </div>
</template>

<script setup>
import { addClass, getHeight, removeClass } from '@openuxkit/utils/dom';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import ScrollPanelStyle from 'openvue/scrollpanel/style';
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { scrollPanelProps } from './BaseScrollPanel.js';

defineOptions({ name: 'ScrollPanel', inheritAttrs: false });

const props = defineProps(scrollPanelProps);
const $state = reactive({});
const { cx, ptm, ptmi, isUnstyled, $id, finishSetup } = useComponent({ name: 'ScrollPanel', props, state: $state, style: ScrollPanelStyle, provides: ['$pcScrollPanel'] });
Object.assign($state, {
    orientation: 'vertical',
    lastScrollTop: 0,
    lastScrollLeft: 0
});
const { orientation, lastScrollTop, lastScrollLeft } = toRefs($state);
const $refs = useTemplateRefs(['content', 'xBar', 'yBar']);
const $el = useRootElement();
const $fields = {
    initialized: undefined,
    documentResizeListener: undefined,
    documentMouseMoveListener: undefined,
    documentMouseUpListener: undefined,
    frame: undefined,
    scrollXRatio: undefined,
    scrollYRatio: undefined,
    isXBarClicked: undefined,
    isYBarClicked: undefined,
    lastPageX: undefined,
    lastPageY: undefined,
    timer: undefined,
    outsideClickListener: undefined
};

const contentId = computed(() => {
    return $id.value + '_content';
});

function initialize() {
    moveBar();
    bindDocumentResizeListener();
    calculateContainerHeight();
}

function calculateContainerHeight() {
    let containerStyles = getComputedStyle($el.value),
        xBarStyles = getComputedStyle($refs.xBar),
        pureContainerHeight = getHeight($el.value) - parseInt(xBarStyles['height'], 10);

    if (containerStyles['max-height'] !== 'none' && pureContainerHeight === 0) {
        if ($refs.content.offsetHeight + parseInt(xBarStyles['height'], 10) > parseInt(containerStyles['max-height'], 10)) {
            $el.value.style.height = containerStyles['max-height'];
        } else {
            $el.value.style.height = $refs.content.offsetHeight + parseFloat(containerStyles.paddingTop) + parseFloat(containerStyles.paddingBottom) + parseFloat(containerStyles.borderTopWidth) + parseFloat(containerStyles.borderBottomWidth) + 'px';
        }
    }
}

function moveBar() {
    if ($refs.content) {
        /* horizontal scroll */
        let totalWidth = $refs.content.scrollWidth;
        let ownWidth = $refs.content.clientWidth;
        let bottom = ($el.value.clientHeight - $refs.xBar.clientHeight) * -1;

        $fields.scrollXRatio = ownWidth / totalWidth;

        /* vertical scroll */
        let totalHeight = $refs.content.scrollHeight;
        let ownHeight = $refs.content.clientHeight;
        let right = ($el.value.clientWidth - $refs.yBar.clientWidth) * -1;

        $fields.scrollYRatio = ownHeight / totalHeight;

        const scrollBarWidth = Math.max($fields.scrollXRatio * 100, 10);
        const scrollBarHeight = Math.max($fields.scrollYRatio * 100, 10);

        $fields.frame = requestAnimationFrame(() => {
            if ($refs.xBar) {
                if ($fields.scrollXRatio >= 1) {
                    $refs.xBar.setAttribute('data-p-scrollpanel-hidden', 'true');
                    !isUnstyled.value && addClass($refs.xBar, 'p-scrollpanel-hidden');
                } else {
                    $refs.xBar.setAttribute('data-p-scrollpanel-hidden', 'false');
                    !isUnstyled.value && removeClass($refs.xBar, 'p-scrollpanel-hidden');

                    $refs.xBar.style.cssText = 'width:' + scrollBarWidth + '%; inset-inline-start:' + (Math.abs($refs.content.scrollLeft) / (totalWidth - ownWidth)) * (100 - scrollBarWidth) + '%;bottom:' + bottom + 'px;';
                }
            }

            if ($refs.yBar) {
                if ($fields.scrollYRatio >= 1) {
                    $refs.yBar.setAttribute('data-p-scrollpanel-hidden', 'true');
                    !isUnstyled.value && addClass($refs.yBar, 'p-scrollpanel-hidden');
                } else {
                    $refs.yBar.setAttribute('data-p-scrollpanel-hidden', 'false');
                    !isUnstyled.value && removeClass($refs.yBar, 'p-scrollpanel-hidden');

                    $refs.yBar.style.cssText =
                        'height:' + scrollBarHeight + '%; top: calc(' + ($refs.content.scrollTop / (totalHeight - ownHeight)) * (100 - scrollBarHeight) + '% - ' + $refs.xBar.clientHeight + 'px); inset-inline-end:' + right + 'px;';
                }
            }
        });
    }
}

function onYBarMouseDown(e) {
    $fields.isYBarClicked = true;
    $refs.yBar.focus();
    $fields.lastPageY = e.pageY;
    $refs.yBar.setAttribute('data-p-scrollpanel-grabbed', 'true');
    !isUnstyled.value && addClass($refs.yBar, 'p-scrollpanel-grabbed');
    document.body.setAttribute('data-p-scrollpanel-grabbed', 'true');
    !isUnstyled.value && addClass(document.body, 'p-scrollpanel-grabbed');

    bindDocumentMouseListeners();
    e.preventDefault();
}

function onXBarMouseDown(e) {
    $fields.isXBarClicked = true;
    $refs.xBar.focus();
    $fields.lastPageX = e.pageX;
    $refs.yBar.setAttribute('data-p-scrollpanel-grabbed', 'false');
    !isUnstyled.value && addClass($refs.xBar, 'p-scrollpanel-grabbed');
    document.body.setAttribute('data-p-scrollpanel-grabbed', 'false');
    !isUnstyled.value && addClass(document.body, 'p-scrollpanel-grabbed');

    bindDocumentMouseListeners();
    e.preventDefault();
}

function onScroll(event) {
    if ($state.lastScrollLeft !== event.target.scrollLeft) {
        $state.lastScrollLeft = event.target.scrollLeft;
        $state.orientation = 'horizontal';
    } else if ($state.lastScrollTop !== event.target.scrollTop) {
        $state.lastScrollTop = event.target.scrollTop;
        $state.orientation = 'vertical';
    }

    moveBar();
}

function onKeyDown(event) {
    if ($state.orientation === 'vertical') {
        switch (event.code) {
            case 'ArrowDown': {
                setTimer('scrollTop', props.step);
                event.preventDefault();
                break;
            }

            case 'ArrowUp': {
                setTimer('scrollTop', props.step * -1);
                event.preventDefault();
                break;
            }

            case 'ArrowLeft':

            case 'ArrowRight': {
                event.preventDefault();
                break;
            }

            default:
                //no op
                break;
        }
    } else if ($state.orientation === 'horizontal') {
        switch (event.code) {
            case 'ArrowRight': {
                setTimer('scrollLeft', props.step);
                event.preventDefault();
                break;
            }

            case 'ArrowLeft': {
                setTimer('scrollLeft', props.step * -1);
                event.preventDefault();
                break;
            }

            case 'ArrowDown':

            case 'ArrowUp': {
                event.preventDefault();
                break;
            }

            default:
                //no op
                break;
        }
    }
}

function onKeyUp() {
    clearTimer();
}

function repeat(bar, step) {
    $refs.content[bar] += step;
    moveBar();
}

function setTimer(bar, step) {
    clearTimer();
    $fields.timer = setTimeout(() => {
        repeat(bar, step);
    }, 40);
}

function clearTimer() {
    if ($fields.timer) {
        clearTimeout($fields.timer);
    }
}

function onDocumentMouseMove(e) {
    if ($fields.isXBarClicked) {
        onMouseMoveForXBar(e);
    } else if ($fields.isYBarClicked) {
        onMouseMoveForYBar(e);
    } else {
        onMouseMoveForXBar(e);
        onMouseMoveForYBar(e);
    }
}

function onMouseMoveForXBar(e) {
    let deltaX = e.pageX - $fields.lastPageX;

    $fields.lastPageX = e.pageX;

    $fields.frame = requestAnimationFrame(() => {
        $refs.content.scrollLeft += deltaX / $fields.scrollXRatio;
    });
}

function onMouseMoveForYBar(e) {
    let deltaY = e.pageY - $fields.lastPageY;

    $fields.lastPageY = e.pageY;

    $fields.frame = requestAnimationFrame(() => {
        $refs.content.scrollTop += deltaY / $fields.scrollYRatio;
    });
}

function onFocus(event) {
    if ($refs.xBar.isSameNode(event.target)) {
        $state.orientation = 'horizontal';
    } else if ($refs.yBar.isSameNode(event.target)) {
        $state.orientation = 'vertical';
    }
}

function onBlur() {
    if ($state.orientation === 'horizontal') {
        $state.orientation = 'vertical';
    }
}

function onDocumentMouseUp() {
    $refs.yBar.setAttribute('data-p-scrollpanel-grabbed', 'false');
    !isUnstyled.value && removeClass($refs.yBar, 'p-scrollpanel-grabbed');
    $refs.xBar.setAttribute('data-p-scrollpanel-grabbed', 'false');
    !isUnstyled.value && removeClass($refs.xBar, 'p-scrollpanel-grabbed');
    document.body.setAttribute('data-p-scrollpanel-grabbed', 'false');
    !isUnstyled.value && removeClass(document.body, 'p-scrollpanel-grabbed');

    unbindDocumentMouseListeners();
    $fields.isXBarClicked = false;
    $fields.isYBarClicked = false;
}

function requestAnimationFrame(f) {
    let frame = window.requestAnimationFrame || timeoutFrame;

    return frame(f);
}

function refresh() {
    moveBar();
}

function scrollTop(scrollTop) {
    let scrollableHeight = $refs.content.scrollHeight - $refs.content.clientHeight;

    scrollTop = scrollTop > scrollableHeight ? scrollableHeight : scrollTop > 0 ? scrollTop : 0;
    $refs.content.scrollTop = scrollTop;
}

function timeoutFrame(fn) {
    setTimeout(fn, 0);
}

function bindDocumentMouseListeners() {
    if (!$fields.documentMouseMoveListener) {
        $fields.documentMouseMoveListener = (e) => {
            onDocumentMouseMove(e);
        };

        document.addEventListener('mousemove', $fields.documentMouseMoveListener);
    }

    if (!$fields.documentMouseUpListener) {
        $fields.documentMouseUpListener = (e) => {
            onDocumentMouseUp(e);
        };

        document.addEventListener('mouseup', $fields.documentMouseUpListener);
    }
}

function unbindDocumentMouseListeners() {
    if ($fields.documentMouseMoveListener) {
        document.removeEventListener('mousemove', $fields.documentMouseMoveListener);
        $fields.documentMouseMoveListener = null;
    }

    if ($fields.documentMouseUpListener) {
        document.removeEventListener('mouseup', $fields.documentMouseUpListener);
        $fields.documentMouseUpListener = null;
    }
}

function bindDocumentResizeListener() {
    if (!$fields.documentResizeListener) {
        $fields.documentResizeListener = () => {
            moveBar();
        };

        window.addEventListener('resize', $fields.documentResizeListener);
    }
}

function unbindDocumentResizeListener() {
    if ($fields.documentResizeListener) {
        window.removeEventListener('resize', $fields.documentResizeListener);
        $fields.documentResizeListener = null;
    }
}

finishSetup({
    contentId,
    initialize,
    calculateContainerHeight,
    moveBar,
    onYBarMouseDown,
    onXBarMouseDown,
    onScroll,
    onKeyDown,
    onKeyUp,
    repeat,
    setTimer,
    clearTimer,
    onDocumentMouseMove,
    onMouseMoveForXBar,
    onMouseMoveForYBar,
    onFocus,
    onBlur,
    onDocumentMouseUp,
    requestAnimationFrame,
    refresh,
    scrollTop,
    timeoutFrame,
    bindDocumentMouseListeners,
    unbindDocumentMouseListeners,
    bindDocumentResizeListener,
    unbindDocumentResizeListener,
    $fields
});

onMounted(() => {
    if ($el.value.offsetParent) {
        initialize();
    }
});
onUpdated(() => {
    if (!$fields.initialized && $el.value.offsetParent) {
        initialize();
    }
});
onBeforeUnmount(() => {
    unbindDocumentResizeListener();

    if ($fields.frame) {
        window.cancelAnimationFrame($fields.frame);
    }
});

defineExpose({ refresh, scrollTop });
</script>
