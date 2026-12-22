<template>
    <textarea :class="cx('root')" :value="d_value" :name="name" :disabled="disabled" :aria-invalid="invalid || undefined" :data-p="dataP" @input="onInput" v-bind="attrs"></textarea>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { inputEmits, useInput } from '@openvue/core/useinput';
import TextareaStyle from 'openvue/textarea/style';
import { computed, mergeProps, onBeforeUnmount, onMounted, onUpdated, toRef } from 'vue';
import { textareaProps } from './BaseTextarea.js';

defineOptions({ name: 'Textarea', inheritAttrs: false });

const props = defineProps(textareaProps);
const emit = defineEmits(inputEmits);
const $base = useComponent({ name: 'Textarea', props, style: TextareaStyle, provides: ['$pcTextarea'] });
const { cx, ptmi, finishSetup, state: $state } = $base;
const { formField, $filled, $invalid, writeValue, $variant, $fluid } = useInput($base, props, emit);
const d_value = toRef($state, 'd_value');
const $el = useRootElement();
const $fields = {
    observer: undefined
};

const attrs = computed(() => {
    return mergeProps(
        ptmi('root', {
            context: {
                filled: $filled.value,
                disabled: props.disabled
            }
        }),
        formField.value
    );
});
const dataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        fluid: $fluid.value,
        filled: $variant.value === 'filled',
        [props.size]: props.size
    });
});

function resize() {
    if (!$el.value.offsetParent) return;

    const currentHeight = $el.value.style.height;
    const currentHeightValue = parseInt(currentHeight) || 0;
    const initialScrollHeight = $el.value.scrollHeight;

    const needsExpanding = !currentHeightValue || initialScrollHeight > currentHeightValue;
    const needsShrinking = currentHeightValue && initialScrollHeight < currentHeightValue;

    if (needsShrinking) {
        $el.value.style.height = 'auto';
        $el.value.style.height = `${$el.value.scrollHeight}px`;
    } else if (needsExpanding) {
        $el.value.style.height = `${initialScrollHeight}px`;
    }
}

function onInput(event) {
    if (props.autoResize) {
        resize();
    }

    writeValue(event.target.value, event);
}

finishSetup({ attrs, dataP, resize, onInput, $fields });

onMounted(() => {
    if (props.autoResize) {
        $fields.observer = new ResizeObserver(() => {
            // Firefox has issues without the requestAnimationFrame - ResizeObserver loop completed with undelivered notifications.
            requestAnimationFrame(() => {
                resize();
            });
        });
        $fields.observer.observe($el.value);
    }
});
onUpdated(() => {
    if (props.autoResize) {
        resize();
    }
});
onBeforeUnmount(() => {
    if ($fields.observer) {
        $fields.observer.disconnect();
    }
});
</script>
