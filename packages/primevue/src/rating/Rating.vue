<template>
    <div :class="cx('root')" v-bind="ptmi('root')" :data-p="dataP">
        <template v-for="value in stars" :key="value">
            <div :class="cx('option', { value })" @click="onOptionClick($event, value)" v-bind="getPTOptions('option', value)" :data-p-active="value <= d_value" :data-p-focused="value === focusedOptionIndex" :data-p="dataOption(value)">
                <span class="p-hidden-accessible" v-bind="ptm('hiddenOptionInputContainer')" :data-p-hidden-accessible="true">
                    <input
                        type="radio"
                        :value="value"
                        :name="namex"
                        :checked="d_value === value"
                        :disabled="disabled"
                        :readonly="readonly"
                        :aria-label="starAriaLabel(value)"
                        @focus="onFocus($event, value)"
                        @blur="onBlur"
                        @change="onChange($event, value)"
                        v-bind="ptm('hiddenOptionInput')"
                    />
                </span>
                <slot v-if="value <= d_value" name="onicon" :value="value" :toggleCallback="(event) => onChange(event, value)" :class="cx('onIcon')">
                    <component :is="onIcon ? 'span' : 'StarFillIcon'" :class="[cx('onIcon'), onIcon]" v-bind="ptm('onIcon')" />
                </slot>
                <slot v-else name="officon" :value="value" :class="cx('offIcon')" :toggleCallback="(event) => onChange(event, value)">
                    <component :is="offIcon ? 'span' : 'StarIcon'" :class="[cx('offIcon'), offIcon]" v-bind="ptm('offIcon')" />
                </slot>
            </div>
        </template>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { focus, getFirstFocusableElement } from '@openuxkit/utils/dom';
import { useComponent } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import BanIcon from '@openvue/icons/ban';
import StarIcon from '@openvue/icons/star';
import StarFillIcon from '@openvue/icons/starfill';
import RatingStyle from 'openvue/rating/style';
import { computed, reactive, toRef, toRefs } from 'vue';
import { ratingProps, ratingEmits } from './BaseRating.js';

defineOptions({ name: 'Rating', inheritAttrs: false, components: { StarFillIcon, StarIcon, BanIcon } });

const props = defineProps(ratingProps);
const $state = reactive({});
const emit = defineEmits(ratingEmits);
const $base = useComponent({ name: 'Rating', props, state: $state, style: RatingStyle, provides: ['$pcRating'] });
const { cx, ptm, ptmi, $attrSelector, getPrimeVue, finishSetup } = $base;
const { formField, writeValue } = useEditableHolder($base, props, emit);
Object.assign($state, {
    focusedOptionIndex: -1,
    isFocusVisibleItem: true
});
const { focusedOptionIndex, isFocusVisibleItem } = toRefs($state);
const d_value = toRef($state, 'd_value');

const namex = computed(() => {
    return props.name || `${$attrSelector}_name`;
});
const dataP = computed(() => {
    return cn({
        readonly: props.readonly,
        disabled: props.disabled
    });
});

function getPTOptions(key, value) {
    return ptm(key, {
        context: {
            active: value <= $state.d_value,
            focused: value === $state.focusedOptionIndex
        }
    });
}

function onOptionClick(event, value) {
    if (!props.readonly && !props.disabled) {
        onOptionSelect(event, value);
        $state.isFocusVisibleItem = false;
        const firstFocusableEl = getFirstFocusableElement(event.currentTarget);

        firstFocusableEl && focus(firstFocusableEl);
    }
}

function onFocus(event, value) {
    $state.focusedOptionIndex = value;
    $state.isFocusVisibleItem = event.sourceCapabilities?.firesTouchEvents === false;

    emit('focus', event);
}

function onBlur(event) {
    $state.focusedOptionIndex = -1;
    emit('blur', event);
    formField.value.onBlur?.();
}

function onChange(event, value) {
    onOptionSelect(event, value);
    $state.isFocusVisibleItem = true;
}

function onOptionSelect(event, value) {
    if ($state.focusedOptionIndex === value || $state.d_value === value) {
        $state.focusedOptionIndex = -1;
        updateModel(event, null);
    } else {
        $state.focusedOptionIndex = value;
        updateModel(event, value || null);
    }
}

function updateModel(event, value) {
    writeValue(value, event);
    emit('change', { originalEvent: event, value });
}

function starAriaLabel(value) {
    return value === 1 ? getPrimeVue().config.locale.aria.star : getPrimeVue().config.locale.aria.stars.replace(/{star}/g, value);
}

function dataOption(value) {
    return cn({
        readonly: props.readonly,
        disabled: props.disabled,
        active: value <= $state.d_value,
        'focus-visible': value === $state.focusedOptionIndex && $state.isFocusVisibleItem
    });
}

finishSetup({ namex, dataP, getPTOptions, onOptionClick, onFocus, onBlur, onChange, onOptionSelect, updateModel, starAriaLabel, dataOption });
</script>
