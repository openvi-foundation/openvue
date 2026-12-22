<template>
    <div :class="cx('root')" @click="onBarClick" v-bind="ptmi('root')" :data-p-sliding="false" :data-p="dataP">
        <span :class="cx('range')" :style="[sx('range'), rangeStyle()]" v-bind="ptm('range')" :data-p="dataP"></span>
        <span v-if="tickValues.length" :class="cx('ticks')" :style="sx('ticks', isUnstyled)" aria-hidden="true" v-bind="ptm('ticks')" :data-p="dataP">
            <span
                v-for="tick of tickValues"
                :key="tick"
                :class="cx('tick', { active: isTickActive(tick) })"
                :style="[sx('tick'), positionStyle(getPosition(tick))]"
                v-bind="getTickPTOptions(tick)"
                :data-p-active="isTickActive(tick)"
                :data-p="dataP"
            ></span>
        </span>
        <span
            v-if="!range"
            :class="cx('handle')"
            :style="[sx('handle'), handleStyle()]"
            @touchstart.passive="onDragStart($event)"
            @touchmove.passive="onDrag($event)"
            @touchend="onDragEnd($event)"
            @mousedown="onMouseDown($event)"
            @keydown="onKeyDown($event)"
            @blur="onBlur($event)"
            :tabindex="disabled ? -1 : tabindex"
            role="slider"
            :aria-valuemin="min"
            :aria-valuenow="d_value"
            :aria-valuemax="max"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-orientation="orientation"
            :aria-disabled="disabled"
            v-bind="ptm('handle')"
            :data-p="dataP"
        ></span>
        <span
            v-if="range"
            :class="cx('handle')"
            :style="[sx('handle'), rangeStartHandleStyle()]"
            @touchstart.passive="onDragStart($event, 0)"
            @touchmove.passive="onDrag($event)"
            @touchend="onDragEnd($event)"
            @mousedown="onMouseDown($event, 0)"
            @keydown="onKeyDown($event, 0)"
            @blur="onBlur($event, 0)"
            :tabindex="disabled ? -1 : tabindex"
            role="slider"
            :aria-valuemin="min"
            :aria-valuenow="d_value ? d_value[0] : null"
            :aria-valuemax="max"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-orientation="orientation"
            :aria-disabled="disabled"
            v-bind="ptm('startHandler')"
            :data-p="dataP"
        ></span>
        <span
            v-if="range"
            :class="cx('handle')"
            :style="[sx('handle'), rangeEndHandleStyle()]"
            @touchstart.passive="onDragStart($event, 1)"
            @touchmove.passive="onDrag($event)"
            @touchend="onDragEnd($event)"
            @mousedown="onMouseDown($event, 1)"
            @keydown="onKeyDown($event, 1)"
            @blur="onBlur($event, 1)"
            :tabindex="disabled ? -1 : tabindex"
            role="slider"
            :aria-valuemin="min"
            :aria-valuenow="d_value ? d_value[1] : null"
            :aria-valuemax="max"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-orientation="orientation"
            :aria-disabled="disabled"
            v-bind="ptm('endHandler')"
            :data-p="dataP"
        ></span>
    </div>
</template>

<script>
const MIN_TICK_SPACING = 8;
</script>

<script setup>
import { cn } from '@openuxkit/utils';
import { getAttribute, getWindowScrollLeft, getWindowScrollTop, isRTL } from '@openuxkit/utils/dom';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import SliderStyle from 'openvue/slider/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRef, toRefs, watch } from 'vue';
import { sliderProps, sliderEmits } from './BaseSlider.js';

defineOptions({ name: 'Slider', inheritAttrs: false });

const props = defineProps(sliderProps);
const $state = reactive({});
const emit = defineEmits(sliderEmits);
const $base = useComponent({ name: 'Slider', props, state: $state, style: SliderStyle, provides: ['$pcSlider'] });
const { cx, ptm, ptmi, sx, isUnstyled, register, finishSetup } = $base;
const { formField, writeValue } = useEditableHolder($base, props, emit);
Object.assign($state, {
    trackLength: null
});
const { trackLength } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $el = useRootElement();
const $fields = {
    dragging: undefined,
    handleIndex: undefined,
    initX: undefined,
    initY: undefined,
    barWidth: undefined,
    barHeight: undefined,
    dragListener: undefined,
    dragEndListener: undefined,
    resizeObserver: undefined
};

const value = computed(() => {
    if (props.range) {
        return [$state.d_value?.[0] ?? props.min, $state.d_value?.[1] ?? props.max];
    }

    return $state.d_value ?? props.min;
});
const stepSize = computed(() => {
    return props.step || 1;
});
const precision = computed(() => {
    const decimals = (number) => String(number).split('.')[1]?.length ?? 0;

    return Math.max(decimals(stepSize.value), decimals(props.min));
});
const tickValues = computed(() => {
    if (!props.ticks || !$state.trackLength || !(props.max > props.min)) return [];

    const steps = Math.floor((props.max - props.min) / stepSize.value + 1e-9);
    const spacing = ($state.trackLength * stepSize.value) / (props.max - props.min);

    if (steps < 1 || spacing < MIN_TICK_SPACING) return [];

    return Array.from({ length: steps + 1 }, (_, i) => roundToPrecision(props.min + i * stepSize.value));
});
const horizontal = computed(() => {
    return props.orientation === 'horizontal';
});
const vertical = computed(() => {
    return props.orientation === 'vertical';
});
const handlePosition = computed(() => {
    if (value.value < props.min) return 0;
    else if (value.value > props.max) return 100;
    else return ((value.value - props.min) * 100) / (props.max - props.min);
});
const rangeStartPosition = computed(() => {
    if (value.value && value.value[0] !== undefined) {
        if (value.value[0] < props.min) return 0;
        else return ((value.value[0] - props.min) * 100) / (props.max - props.min);
    } else return 0;
});
const rangeEndPosition = computed(() => {
    if (value.value && value.value.length === 2 && value.value[1] !== undefined) {
        if (value.value[1] > props.max) return 100;
        else return ((value.value[1] - props.min) * 100) / (props.max - props.min);
    } else return 100;
});
const dataP = computed(() => {
    return cn({
        [props.orientation]: props.orientation
    });
});

function updateDomData() {
    let rect = $el.value.getBoundingClientRect();

    $fields.initX = rect.left + getWindowScrollLeft();
    $fields.initY = rect.top + getWindowScrollTop();
    $fields.barWidth = $el.value.offsetWidth;
    $fields.barHeight = $el.value.offsetHeight;
}

function setValue(event) {
    let handleValue;
    let pageX = event.touches ? event.touches[0].pageX : event.pageX;
    let pageY = event.touches ? event.touches[0].pageY : event.pageY;

    if (props.orientation === 'horizontal') {
        // @todo: Check this
        if (isRTL($el.value)) {
            handleValue = (($fields.initX + $fields.barWidth - pageX) * 100) / $fields.barWidth;
        } else {
            handleValue = ((pageX - $fields.initX) * 100) / $fields.barWidth;
        }
    } else {
        handleValue = (($fields.initY + $fields.barHeight - pageY) * 100) / $fields.barHeight;
    }

    if (props.inverted) {
        handleValue = 100 - handleValue;
    }

    const newValue = (props.max - props.min) * (handleValue / 100) + props.min;

    updateModel(event, snapToStep(newValue));
}

function snapToStep(value) {
    const clamped = Math.min(Math.max(value, props.min), props.max);
    const snapped = props.min + Math.round((clamped - props.min) / stepSize.value) * stepSize.value;

    return Math.min(roundToPrecision(snapped), props.max);
}

function roundToPrecision(value) {
    const factor = 10 ** precision.value;

    return Math.round(value * factor) / factor;
}

function stepBy(event, count) {
    const localValue = props.range ? value.value[$fields.handleIndex] : value.value;
    const position = (localValue - props.min) / stepSize.value;
    const nearest = Math.round(position);
    let current;

    if (Math.abs(position - nearest) < 1e-9) current = nearest;
    else current = count > 0 ? Math.floor(position) : Math.ceil(position);

    const newValue = snapToStep(props.min + (current + count) * stepSize.value);

    if ((newValue - localValue) * count >= 0) {
        updateModel(event, newValue);
    }
}

function updateModel(event, localValue) {
    let modelValue;

    if (props.range) {
        const index = $fields.handleIndex === 0 ? 0 : 1;

        if ($state.d_value?.[index] === localValue) return;

        modelValue = [...value.value];
        modelValue[index] = localValue;
    } else {
        if ($state.d_value === localValue) return;

        modelValue = localValue;
    }

    writeValue(modelValue, event);
    emit('change', modelValue);
}

function onDragStart(event, index) {
    if (props.disabled) {
        return;
    }

    $el.value.setAttribute('data-p-sliding', true);
    $fields.dragging = true;
    updateDomData();

    if (props.range && value.value[0] === snapToStep(props.max)) {
        $fields.handleIndex = 0;
    } else {
        $fields.handleIndex = index;
    }

    event.currentTarget.focus();
}

function onDrag(event) {
    if ($fields.dragging) {
        setValue(event);
    }
}

function onDragEnd(event) {
    if ($fields.dragging) {
        $fields.dragging = false;
        $el.value.setAttribute('data-p-sliding', false);
        emit('slideend', { originalEvent: event, value: value.value });
    }
}

function onBarClick(event) {
    if (props.disabled) {
        return;
    }

    if (getAttribute(event.target, 'data-pc-section') !== 'handle') {
        updateDomData();
        setValue(event);
    }
}

function onMouseDown(event, index) {
    bindDragListeners();
    onDragStart(event, index);
}

function onKeyDown(event, index) {
    if (props.disabled) {
        return;
    }

    $fields.handleIndex = index;

    switch (event.code) {
        case 'ArrowDown':
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'ArrowRight':
            stepBy(event, getArrowStep(event.code));
            break;

        case 'PageDown':
            stepBy(event, -10);
            break;

        case 'PageUp':
            stepBy(event, 10);
            break;

        case 'Home':
            updateModel(event, props.min);
            break;

        case 'End':
            updateModel(event, snapToStep(props.max));
            break;

        default:
            return;
    }

    event.preventDefault();
}

function getArrowStep(code) {
    const step = code === 'ArrowUp' || code === 'ArrowRight' ? 1 : -1;
    const alongAxis = horizontal.value ? code === 'ArrowLeft' || code === 'ArrowRight' : code === 'ArrowUp' || code === 'ArrowDown';
    const reversed = horizontal.value ? props.inverted !== isRTL($el.value) : props.inverted;

    return alongAxis && reversed ? -step : step;
}

function onBlur(event, index) {
    formField.value.onBlur?.(event);
}

function bindDragListeners() {
    if (!$fields.dragListener) {
        $fields.dragListener = onDrag;
        document.addEventListener('mousemove', $fields.dragListener);
    }

    if (!$fields.dragEndListener) {
        $fields.dragEndListener = onDragEnd;
        document.addEventListener('mouseup', $fields.dragEndListener);
    }
}

function updateTrackLength() {
    $state.trackLength = horizontal.value ? $el.value.offsetWidth : $el.value.offsetHeight;
}

function bindResizeObserver() {
    updateTrackLength();

    if (!$fields.resizeObserver && typeof ResizeObserver !== 'undefined') {
        $fields.resizeObserver = new ResizeObserver(() => updateTrackLength());
        $fields.resizeObserver.observe($el.value);
    }
}

function unbindResizeObserver() {
    if ($fields.resizeObserver) {
        $fields.resizeObserver.disconnect();
        $fields.resizeObserver = null;
    }
}

function unbindDragListeners() {
    if ($fields.dragListener) {
        document.removeEventListener('mousemove', $fields.dragListener);
        $fields.dragListener = null;
    }

    if ($fields.dragEndListener) {
        document.removeEventListener('mouseup', $fields.dragEndListener);
        $fields.dragEndListener = null;
    }
}

function rangeStyle() {
    let start;
    let size;

    if (props.range) {
        size = Math.abs(rangeEndPosition.value - rangeStartPosition.value);
        start = Math.min(rangeStartPosition.value, rangeEndPosition.value);

        if (props.inverted) start = 100 - start - size;
    } else {
        size = handlePosition.value;

        if (props.inverted) start = 100 - size;
    }

    const offset = start === undefined ? undefined : start + '%';

    return horizontal.value ? { 'inset-inline-start': offset, width: size + '%' } : { bottom: offset, height: size + '%' };
}

function positionStyle(position) {
    const offset = (props.inverted ? 100 - position : position) + '%';

    return horizontal.value ? { 'inset-inline-start': offset } : { bottom: offset };
}

function handleStyle() {
    return positionStyle(handlePosition.value);
}

function rangeStartHandleStyle() {
    return positionStyle(rangeStartPosition.value);
}

function rangeEndHandleStyle() {
    return positionStyle(rangeEndPosition.value);
}

function getPosition(value) {
    return ((value - props.min) * 100) / (props.max - props.min);
}

function isTickActive(tick) {
    if (props.range) {
        const [start, end] = value.value;

        return tick >= Math.min(start, end) && tick <= Math.max(start, end);
    }

    return tick <= value.value;
}

function getTickPTOptions(tick) {
    return ptm('tick', {
        context: {
            value: tick,
            active: isTickActive(tick)
        }
    });
}

register({
    value,
    stepSize,
    precision,
    tickValues,
    horizontal,
    vertical,
    handlePosition,
    rangeStartPosition,
    rangeEndPosition,
    dataP,
    updateDomData,
    setValue,
    snapToStep,
    roundToPrecision,
    stepBy,
    updateModel,
    onDragStart,
    onDrag,
    onDragEnd,
    onBarClick,
    onMouseDown,
    onKeyDown,
    getArrowStep,
    onBlur,
    bindDragListeners,
    updateTrackLength,
    bindResizeObserver,
    unbindResizeObserver,
    unbindDragListeners,
    rangeStyle,
    positionStyle,
    handleStyle,
    rangeStartHandleStyle,
    rangeEndHandleStyle,
    getPosition,
    isTickActive,
    getTickPTOptions,
    $fields
});

watch(
    () => props.ticks,
    (newValue) => {
        newValue ? bindResizeObserver() : unbindResizeObserver();
    }
);
watch(
    () => props.orientation,
    () => {
        if (props.ticks) updateTrackLength();
    },
    { flush: 'post' }
);

finishSetup();

onMounted(() => {
    if (props.ticks) bindResizeObserver();
});
onBeforeUnmount(() => {
    unbindDragListeners();
    unbindResizeObserver();
});
</script>
