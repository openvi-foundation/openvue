<template>
    <div :class="cx('root')" :data-p-resizing="false" :data-p="dataP" v-bind="ptmi('root', getPTOptions)">
        <template v-for="(panel, i) of panels" :key="i">
            <component :is="panel" tabindex="-1"></component>
            <div
                v-if="i !== panels.length - 1"
                ref="gutter"
                :class="cx('gutter')"
                tabindex="-1"
                @mousedown="onGutterMouseDown($event, i)"
                @touchstart="onGutterTouchStart($event, i)"
                @touchmove="onGutterTouchMove($event, i)"
                @touchend="onGutterTouchEnd($event, i)"
                :data-p-gutter-resizing="false"
                :data-p="dataP"
                v-bind="ptm('gutter')"
            >
                <div
                    :class="cx('gutterHandle')"
                    role="separator"
                    tabindex="0"
                    :style="[gutterStyle]"
                    :aria-orientation="layout"
                    :aria-valuenow="prevSize"
                    @keyup="onGutterKeyUp"
                    @keydown="onGutterKeyDown($event, i)"
                    :data-p="dataP"
                    v-bind="ptm('gutterHandle')"
                ></div>
            </div>
        </template>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { getHeight, getOuterHeight, getOuterWidth, getWidth, isRTL } from '@openuxkit/utils/dom';
import { isArray, isNotEmpty } from '@openuxkit/utils/object';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { getVNodeProp } from '@openvue/core/utils';
import SplitterStyle from 'openvue/splitter/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { splitterProps, splitterEmits } from './BaseSplitter.js';

defineOptions({ name: 'Splitter', inheritAttrs: false });

const props = defineProps(splitterProps);
const $state = reactive({});
const emit = defineEmits(splitterEmits);
const { cx, ptm, ptmi, $parentInstance, $slots, register, finishSetup } = useComponent({ name: 'Splitter', props, state: $state, style: SplitterStyle, provides: ['$pcSplitter'] });
Object.assign($state, {
    prevSize: null
});
const { prevSize } = toRefs($state);
const $refs = useTemplateRefs(['gutter']);
const $el = useRootElement();
const $fields = {
    dragging: undefined,
    mouseMoveListener: undefined,
    mouseUpListener: undefined,
    touchMoveListener: undefined,
    touchEndListener: undefined,
    size: undefined,
    gutterElement: undefined,
    startPos: undefined,
    prevPanelElement: undefined,
    nextPanelElement: undefined,
    nextPanelSize: undefined,
    prevPanelSize: undefined,
    panelSizes: undefined,
    prevPanelIndex: undefined,
    timer: undefined
};

const panels = computed(() => {
    const panels = [];

    ($slots.default?.() ?? []).forEach((child) => {
        if (isSplitterPanel(child)) {
            panels.push(child);
        } else if (child.children instanceof Array) {
            child.children.forEach((nestedChild) => {
                if (isSplitterPanel(nestedChild)) {
                    panels.push(nestedChild);
                }
            });
        }
    });

    return panels;
});
const panelSizeConfig = computed(() => {
    // programmatic changes
    return panels.value.map((panel) => getPanelSize(panel)).join(',');
});
const gutterStyle = computed(() => {
    if (horizontal.value) return { width: props.gutterSize + 'px' };
    else return { height: props.gutterSize + 'px' };
});
const horizontal = computed(() => {
    return props.layout === 'horizontal';
});
const getPTOptions = computed(() => {
    return {
        context: {
            nested: $parentInstance?.nestedState
        }
    };
});
const prevPanelMinSize = computed(() => {
    const prevPanelMinSize = getVNodeProp(panels.value[$fields.prevPanelIndex], 'minSize');

    if (panels.value[$fields.prevPanelIndex].props && prevPanelMinSize) {
        return prevPanelMinSize;
    }

    return 0;
});
const nextPanelMinSize = computed(() => {
    const nextPanelMinSize = getVNodeProp(panels.value[$fields.prevPanelIndex + 1], 'minSize');

    if (panels.value[$fields.prevPanelIndex + 1].props && nextPanelMinSize) {
        return nextPanelMinSize;
    }

    return 0;
});
const dataP = computed(() => {
    return cn({
        [props.layout]: props.layout,
        nested: $parentInstance?.nestedState != null
    });
});

function isSplitterPanel(child) {
    return child.type.name === 'SplitterPanel';
}

function getPanelSize(panel) {
    let size = panel.props && isNotEmpty(panel.props.size) ? panel.props.size : null;

    return size ?? 100 / panels.value.length;
}

function initializePanels() {
    if (panels.value && panels.value.length) {
        let initialized = false;

        if (isStateful()) {
            initialized = restoreState();
        }

        if (!initialized) {
            let children = [...$el.value.children].filter((child) => child.getAttribute('data-pc-name') === 'splitterpanel');
            let _panelSizes = [];

            panels.value.map((panel, i) => {
                let panelSize = getPanelSize(panel);

                _panelSizes[i] = panelSize;
                children[i].style.flexBasis = 'calc(' + panelSize + '% - ' + (panels.value.length - 1) * props.gutterSize + 'px)';
            });

            $fields.panelSizes = _panelSizes;
            $state.prevSize = parseFloat(_panelSizes[0]).toFixed(4);
        }
    }
}

function onResizeStart(event, index, isKeyDown) {
    $fields.gutterElement = event.currentTarget || event.target.parentElement;
    $fields.size = horizontal.value ? getWidth($el.value) : getHeight($el.value);

    if (!isKeyDown) {
        $fields.dragging = true;
        $fields.startPos = props.layout === 'horizontal' ? event.pageX || event.changedTouches[0].pageX : event.pageY || event.changedTouches[0].pageY;
    }

    $fields.prevPanelElement = $fields.gutterElement.previousElementSibling;
    $fields.nextPanelElement = $fields.gutterElement.nextElementSibling;

    if (isKeyDown) {
        $fields.prevPanelSize = horizontal.value ? getOuterWidth($fields.prevPanelElement, true) : getOuterHeight($fields.prevPanelElement, true);
        $fields.nextPanelSize = horizontal.value ? getOuterWidth($fields.nextPanelElement, true) : getOuterHeight($fields.nextPanelElement, true);
    } else {
        $fields.prevPanelSize = (100 * (horizontal.value ? getOuterWidth($fields.prevPanelElement, true) : getOuterHeight($fields.prevPanelElement, true))) / $fields.size;
        $fields.nextPanelSize = (100 * (horizontal.value ? getOuterWidth($fields.nextPanelElement, true) : getOuterHeight($fields.nextPanelElement, true))) / $fields.size;
    }

    $fields.prevPanelIndex = index;
    emit('resizestart', { originalEvent: event, sizes: $fields.panelSizes });
    $refs.gutter[index].setAttribute('data-p-gutter-resizing', true);
    $el.value.setAttribute('data-p-resizing', true);
}

function onResize(event, step, isKeyDown) {
    let newPos, newPrevPanelSize, newNextPanelSize;

    if (isKeyDown) {
        if (horizontal.value) {
            newPrevPanelSize = (100 * ($fields.prevPanelSize + step)) / $fields.size;
            newNextPanelSize = (100 * ($fields.nextPanelSize - step)) / $fields.size;
        } else {
            newPrevPanelSize = (100 * ($fields.prevPanelSize - step)) / $fields.size;
            newNextPanelSize = (100 * ($fields.nextPanelSize + step)) / $fields.size;
        }
    } else {
        if (horizontal.value) {
            if (isRTL($el.value)) {
                newPos = (($fields.startPos - event.pageX) * 100) / $fields.size;
            } else {
                newPos = ((event.pageX - $fields.startPos) * 100) / $fields.size;
            }
        } else {
            newPos = ((event.pageY - $fields.startPos) * 100) / $fields.size;
        }

        newPrevPanelSize = $fields.prevPanelSize + newPos;
        newNextPanelSize = $fields.nextPanelSize - newPos;
    }

    if (!validateResize(newPrevPanelSize, newNextPanelSize)) {
        newPrevPanelSize = Math.min(Math.max(prevPanelMinSize.value, newPrevPanelSize), 100 - nextPanelMinSize.value);
        newNextPanelSize = Math.min(Math.max(nextPanelMinSize.value, newNextPanelSize), 100 - prevPanelMinSize.value);
    }

    $fields.prevPanelElement.style.flexBasis = 'calc(' + newPrevPanelSize + '% - ' + (panels.value.length - 1) * props.gutterSize + 'px)';
    $fields.nextPanelElement.style.flexBasis = 'calc(' + newNextPanelSize + '% - ' + (panels.value.length - 1) * props.gutterSize + 'px)';
    $fields.panelSizes[$fields.prevPanelIndex] = newPrevPanelSize;
    $fields.panelSizes[$fields.prevPanelIndex + 1] = newNextPanelSize;
    $state.prevSize = parseFloat(newPrevPanelSize).toFixed(4);

    emit('resize', { originalEvent: event, sizes: $fields.panelSizes });
}

function onResizeEnd(event) {
    if (isStateful()) {
        saveState();
    }

    emit('resizeend', { originalEvent: event, sizes: $fields.panelSizes });
    $refs.gutter.forEach((gutter) => gutter.setAttribute('data-p-gutter-resizing', false));
    $el.value.setAttribute('data-p-resizing', false);
    clear();
}

function repeat(event, index, step) {
    onResizeStart(event, index, true);
    onResize(event, step, true);
}

function setTimer(event, index, step) {
    if (!$fields.timer) {
        $fields.timer = setInterval(() => {
            repeat(event, index, step);
        }, 40);
    }
}

function clearTimer() {
    if ($fields.timer) {
        clearInterval($fields.timer);
        $fields.timer = null;
    }
}

function onGutterKeyUp() {
    clearTimer();
    onResizeEnd();
}

function onGutterKeyDown(event, index) {
    switch (event.code) {
        case 'ArrowLeft': {
            if (props.layout === 'horizontal') {
                setTimer(event, index, props.step * -1);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowRight': {
            if (props.layout === 'horizontal') {
                setTimer(event, index, props.step);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowDown': {
            if (props.layout === 'vertical') {
                setTimer(event, index, props.step * -1);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowUp': {
            if (props.layout === 'vertical') {
                setTimer(event, index, props.step);
            }

            event.preventDefault();
            break;
        }

        default:
            //no op
            break;
    }
}

function onGutterMouseDown(event, index) {
    onResizeStart(event, index);
    bindMouseListeners();
}

function onGutterTouchStart(event, index) {
    onResizeStart(event, index);
    bindTouchListeners();
    event.preventDefault();
}

function onGutterTouchMove(event) {
    onResize(event);
    event.preventDefault();
}

function onGutterTouchEnd(event) {
    onResizeEnd(event);
    unbindTouchListeners();
    event.preventDefault();
}

function bindMouseListeners() {
    if (!$fields.mouseMoveListener) {
        $fields.mouseMoveListener = (event) => onResize(event);
        document.addEventListener('mousemove', $fields.mouseMoveListener);
    }

    if (!$fields.mouseUpListener) {
        $fields.mouseUpListener = (event) => {
            onResizeEnd(event);
            unbindMouseListeners();
        };

        document.addEventListener('mouseup', $fields.mouseUpListener);
    }
}

function bindTouchListeners() {
    if (!$fields.touchMoveListener) {
        $fields.touchMoveListener = (event) => onResize(event.changedTouches[0]);
        document.addEventListener('touchmove', $fields.touchMoveListener);
    }

    if (!$fields.touchEndListener) {
        $fields.touchEndListener = (event) => {
            onResizeEnd(event);
            unbindTouchListeners();
        };

        document.addEventListener('touchend', $fields.touchEndListener);
    }
}

function validateResize(newPrevPanelSize, newNextPanelSize) {
    if (newPrevPanelSize > 100 || newPrevPanelSize < 0) return false;
    if (newNextPanelSize > 100 || newNextPanelSize < 0) return false;

    if (prevPanelMinSize.value > newPrevPanelSize) {
        return false;
    }

    if (nextPanelMinSize.value > newNextPanelSize) {
        return false;
    }

    return true;
}

function unbindMouseListeners() {
    if ($fields.mouseMoveListener) {
        document.removeEventListener('mousemove', $fields.mouseMoveListener);
        $fields.mouseMoveListener = null;
    }

    if ($fields.mouseUpListener) {
        document.removeEventListener('mouseup', $fields.mouseUpListener);
        $fields.mouseUpListener = null;
    }
}

function unbindTouchListeners() {
    if ($fields.touchMoveListener) {
        document.removeEventListener('touchmove', $fields.touchMoveListener);
        $fields.touchMoveListener = null;
    }

    if ($fields.touchEndListener) {
        document.removeEventListener('touchend', $fields.touchEndListener);
        $fields.touchEndListener = null;
    }
}

function clear() {
    $fields.dragging = false;
    $fields.size = null;
    $fields.startPos = null;
    $fields.prevPanelElement = null;
    $fields.nextPanelElement = null;
    $fields.prevPanelSize = null;
    $fields.nextPanelSize = null;
    $fields.gutterElement = null;
    $fields.prevPanelIndex = null;
}

function isStateful() {
    return props.stateKey != null;
}

function getStorage() {
    switch (props.stateStorage) {
        case 'local':
            return window.localStorage;

        case 'session':
            return window.sessionStorage;

        default:
            throw new Error(props.stateStorage + ' is not a valid value for the state storage, supported values are "local" and "session".');
    }
}

function saveState() {
    if (isArray($fields.panelSizes)) {
        getStorage().setItem(props.stateKey, JSON.stringify($fields.panelSizes));
    }
}

function restoreState() {
    const storage = getStorage();
    const stateString = storage.getItem(props.stateKey);

    if (stateString) {
        $fields.panelSizes = JSON.parse(stateString);
        let children = [...$el.value.children].filter((child) => child.getAttribute('data-pc-name') === 'splitterpanel');

        children.forEach((child, i) => {
            child.style.flexBasis = 'calc(' + $fields.panelSizes[i] + '% - ' + (panels.value.length - 1) * props.gutterSize + 'px)';
        });

        return true;
    }

    return false;
}

function resetState() {
    initializePanels();
}

register({
    panels,
    panelSizeConfig,
    gutterStyle,
    horizontal,
    getPTOptions,
    prevPanelMinSize,
    nextPanelMinSize,
    dataP,
    isSplitterPanel,
    getPanelSize,
    initializePanels,
    onResizeStart,
    onResize,
    onResizeEnd,
    repeat,
    setTimer,
    clearTimer,
    onGutterKeyUp,
    onGutterKeyDown,
    onGutterMouseDown,
    onGutterTouchStart,
    onGutterTouchMove,
    onGutterTouchEnd,
    bindMouseListeners,
    bindTouchListeners,
    validateResize,
    unbindMouseListeners,
    unbindTouchListeners,
    clear,
    isStateful,
    getStorage,
    saveState,
    restoreState,
    resetState,
    $fields
});

watch(
    () => panelSizeConfig.value,
    () => {
        initializePanels();
    },
    // initializePanels reads the panel elements, so added or removed panels must be patched first
    { flush: 'post' }
);

finishSetup();

onMounted(() => {
    initializePanels();
});
onBeforeUnmount(() => {
    clear();
    unbindMouseListeners();
});
defineExpose({ resetState });
</script>
