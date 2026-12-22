<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <svg
            viewBox="0 0 100 100"
            role="slider"
            :width="size"
            :height="size"
            :tabindex="readonly || disabled ? -1 : tabindex"
            :aria-valuemin="min"
            :aria-valuemax="max"
            :aria-valuenow="d_value"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            @click="onClick"
            @blur="onBlur"
            @keydown="onKeyDown"
            @mousedown="onMouseDown"
            @mouseup="onMouseUp"
            @touchstart="onTouchStart"
            @touchend="onTouchEnd"
            v-bind="ptm('svg')"
        >
            <path :d="rangePath" :stroke-width="strokeWidth" :stroke="rangeColor" :class="cx('range')" v-bind="ptm('range')"></path>
            <path :d="valuePath" :stroke-width="strokeWidth" :stroke="valueColor" :class="cx('value')" v-bind="ptm('value')"></path>
            <text v-if="showValue" :x="50" :y="57" text-anchor="middle" :fill="textColor" :class="cx('text')" v-bind="ptm('text')">{{ valueToDisplay }}</text>
        </svg>
    </div>
</template>

<script>
const Math_PI = 3.14159265358979;
</script>

<script setup>
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import KnobStyle from 'openvue/knob/style';
import { computed, reactive, toRef, toRefs } from 'vue';
import { knobProps, knobEmits } from './BaseKnob.js';

defineOptions({ name: 'Knob', inheritAttrs: false });

const props = defineProps(knobProps);
const $state = reactive({});
const emit = defineEmits(knobEmits);
const $base = useComponent({ name: 'Knob', props, state: $state, style: KnobStyle, provides: ['$pcKnob'] });
const { cx, ptm, ptmi, finishSetup } = $base;
const { formField, writeValue } = useEditableHolder($base, props, emit);
Object.assign($state, {
    radius: 40,
    midX: 50,
    midY: 50,
    minRadians: (4 * Math_PI) / 3,
    maxRadians: -Math_PI / 3
});
const { radius, midX, midY, minRadians, maxRadians } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $el = useRootElement();

const rangePath = computed(() => {
    return `M ${minX.value} ${minY.value} A ${$state.radius} ${$state.radius} 0 1 1 ${maxX.value} ${maxY.value}`;
});
const valuePath = computed(() => {
    return `M ${zeroX.value} ${zeroY.value} A ${$state.radius} ${$state.radius} 0 ${largeArc.value} ${sweep.value} ${valueX.value} ${valueY.value}`;
});
const zeroRadians = computed(() => {
    if (props.min > 0 && props.max > 0) return mapRange(props.min, props.min, props.max, $state.minRadians, $state.maxRadians);
    else return mapRange(0, props.min, props.max, $state.minRadians, $state.maxRadians);
});
const valueRadians = computed(() => {
    return mapRange($state.d_value, props.min, props.max, $state.minRadians, $state.maxRadians);
});
const minX = computed(() => {
    return $state.midX + Math.cos($state.minRadians) * $state.radius;
});
const minY = computed(() => {
    return $state.midY - Math.sin($state.minRadians) * $state.radius;
});
const maxX = computed(() => {
    return $state.midX + Math.cos($state.maxRadians) * $state.radius;
});
const maxY = computed(() => {
    return $state.midY - Math.sin($state.maxRadians) * $state.radius;
});
const zeroX = computed(() => {
    return $state.midX + Math.cos(zeroRadians.value) * $state.radius;
});
const zeroY = computed(() => {
    return $state.midY - Math.sin(zeroRadians.value) * $state.radius;
});
const valueX = computed(() => {
    return $state.midX + Math.cos(valueRadians.value) * $state.radius;
});
const valueY = computed(() => {
    return $state.midY - Math.sin(valueRadians.value) * $state.radius;
});
const largeArc = computed(() => {
    return Math.abs(zeroRadians.value - valueRadians.value) < Math_PI ? 0 : 1;
});
const sweep = computed(() => {
    return valueRadians.value > zeroRadians.value ? 0 : 1;
});
const valueToDisplay = computed(() => {
    if (typeof props.valueTemplate === 'string') {
        return props.valueTemplate.replace(/{value}/g, $state.d_value);
    } else {
        return props.valueTemplate($state.d_value);
    }
});

function updateValueByOffset(offsetX, offsetY) {
    let dx = offsetX - props.size / 2;
    let dy = props.size / 2 - offsetY;
    let angle = Math.atan2(dy, dx);
    let start = -Math_PI / 2 - Math_PI / 6;

    updateModel(angle, start);
}

function updateModel(angle, start) {
    let mappedValue;

    if (angle > $state.maxRadians) mappedValue = mapRange(angle, $state.minRadians, $state.maxRadians, props.min, props.max);
    else if (angle < start) mappedValue = mapRange(angle + 2 * Math_PI, $state.minRadians, $state.maxRadians, props.min, props.max);
    else return;

    let newValue = Math.round((mappedValue - props.min) / props.step) * props.step + props.min;

    writeValue(newValue);
    emit('change', newValue);
}

function updateModelValue(newValue) {
    if (newValue > props.max) writeValue(props.max);
    else if (newValue < props.min) writeValue(props.min);
    else writeValue(newValue);
}

function mapRange(x, inMin, inMax, outMin, outMax) {
    return ((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

function onClick(event) {
    if (!props.disabled && !props.readonly) {
        updateValueByOffset(event.offsetX, event.offsetY);
    }
}

function onBlur(event) {
    formField.value.onBlur?.(event);
}

function onMouseDown(event) {
    if (!props.disabled && !props.readonly) {
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        event.preventDefault();
    }
}

function onMouseUp(event) {
    if (!props.disabled && !props.readonly) {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        event.preventDefault();
    }
}

function onTouchStart(event) {
    if (!props.disabled && !props.readonly) {
        window.addEventListener('touchmove', onTouchMove);
        window.addEventListener('touchend', onTouchEnd);
        event.preventDefault();
    }
}

function onTouchEnd(event) {
    if (!props.disabled && !props.readonly) {
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
        event.preventDefault();
    }
}

function onMouseMove(event) {
    if (!props.disabled && !props.readonly) {
        updateValueByOffset(event.offsetX, event.offsetY);
        event.preventDefault();
    }
}

function onTouchMove(event) {
    if (!props.disabled && !props.readonly && event.touches.length == 1) {
        const rect = $el.value.getBoundingClientRect();
        const touch = event.targetTouches.item(0);
        const offsetX = touch.clientX - rect.left;
        const offsetY = touch.clientY - rect.top;

        updateValueByOffset(offsetX, offsetY);
    }
}

function onKeyDown(event) {
    if (!props.disabled && !props.readonly) {
        switch (event.code) {
            case 'ArrowRight':

            case 'ArrowUp': {
                event.preventDefault();
                updateModelValue($state.d_value + props.step);
                break;
            }

            case 'ArrowLeft':

            case 'ArrowDown': {
                event.preventDefault();
                updateModelValue($state.d_value - props.step);
                break;
            }

            case 'Home': {
                event.preventDefault();
                writeValue(props.min);
                break;
            }

            case 'End': {
                event.preventDefault();
                writeValue(props.max);
                break;
            }

            case 'PageUp': {
                event.preventDefault();
                updateModelValue($state.d_value + 10);
                break;
            }

            case 'PageDown': {
                event.preventDefault();
                updateModelValue($state.d_value - 10);
                break;
            }
        }
    }
}

finishSetup({
    rangePath,
    valuePath,
    zeroRadians,
    valueRadians,
    minX,
    minY,
    maxX,
    maxY,
    zeroX,
    zeroY,
    valueX,
    valueY,
    largeArc,
    sweep,
    valueToDisplay,
    updateValueByOffset,
    updateModel,
    updateModelValue,
    mapRange,
    onClick,
    onBlur,
    onMouseDown,
    onMouseUp,
    onTouchStart,
    onTouchEnd,
    onMouseMove,
    onTouchMove,
    onKeyDown
});
</script>
