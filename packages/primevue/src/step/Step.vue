<template>
    <component v-if="!asChild" :is="as" :class="cx('root')" :aria-current="active ? 'step' : undefined" role="presentation" :data-p-active="active" :data-p-disabled="isStepDisabled" :data-p="dataP" v-bind="getPTOptions('root')">
        <button :id="id" :class="cx('header')" role="tab" type="button" :tabindex="isStepDisabled ? -1 : undefined" :aria-controls="ariaControls" :disabled="isStepDisabled" @click="onStepClick" :data-p="dataP" v-bind="getPTOptions('header')">
            <span :class="cx('number')" :data-p="dataP" v-bind="getPTOptions('number')">{{ activeValue }}</span>
            <span :class="cx('title')" :data-p="dataP" v-bind="getPTOptions('title')">
                <slot />
            </span>
        </button>
        <StepperSeparator v-if="isSeparatorVisible" :data-p="dataP" />
    </component>
    <slot v-else :class="cx('root')" :active="active" :value="value" :a11yAttrs="a11yAttrs" :activateCallback="onStepClick" />
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { find, findSingle } from '@openuxkit/utils/dom';
import { findIndexInList } from '@openuxkit/utils/object';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import StepStyle from 'openvue/step/style';
import { computed, inject, onMounted, onUpdated, reactive, toRefs } from 'vue';
import StepperSeparator from '../stepper/StepperSeparator.vue';
import { stepProps } from './BaseStep.js';

defineOptions({ name: 'Step', inheritAttrs: false, components: { StepperSeparator } });

const props = defineProps(stepProps);
const $state = reactive({});
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Step', props, state: $state, style: StepStyle, provides: ['$pcStep'] });
Object.assign($state, {
    isSeparatorVisible: false,
    isCompleted: false
});
const { isSeparatorVisible, isCompleted } = toRefs($state);
const $el = useRootElement();
const $pcStepper = inject('$pcStepper', null);
const $pcStepList = inject('$pcStepList', null);
const $pcStepItem = inject('$pcStepItem', null);

const active = computed(() => {
    return $pcStepper.isStepActive(activeValue.value);
});
const activeValue = computed(() => {
    return !!$pcStepItem ? $pcStepItem?.value : props.value;
});
const isStepDisabled = computed(() => {
    return !active.value && ($pcStepper.isStepDisabled() || props.disabled);
});
const id = computed(() => {
    return `${$pcStepper?.$id}_step_${activeValue.value}`;
});
const ariaControls = computed(() => {
    return `${$pcStepper?.$id}_steppanel_${activeValue.value}`;
});
const a11yAttrs = computed(() => {
    return {
        root: {
            role: 'presentation',
            'aria-current': active.value ? 'step' : undefined,
            'data-pc-name': 'step',
            'data-pc-section': 'root',
            'data-p-disabled': isStepDisabled.value,
            'data-p-active': active.value
        },
        header: {
            id: id.value,
            role: 'tab',
            taindex: props.disabled ? -1 : undefined,
            'aria-controls': ariaControls.value,
            'data-pc-section': 'header',
            disabled: isStepDisabled.value,
            onClick: onStepClick
        }
    };
});
const dataP = computed(() => {
    return cn({
        disabled: isStepDisabled.value,
        readonly: $pcStepper.linear,
        active: active.value,
        completed: $state.isCompleted,
        vertical: $pcStepItem != null
    });
});

function updateState() {
    if ($el.value && $pcStepList) {
        let index = findIndexInList($el.value, find($pcStepper.$el, '[data-pc-name="step"]'));
        let activeIndex = findIndexInList(findSingle($pcStepper.$el, '[data-pc-name="step"][data-p-active="true"]'), find($pcStepper.$el, '[data-pc-name="step"]'));
        let stepLen = find($pcStepper.$el, '[data-pc-name="step"]').length;

        $state.isSeparatorVisible = index !== stepLen - 1;
        $state.isCompleted = index < activeIndex;
    }
}

function getPTOptions(key) {
    const _ptm = key === 'root' ? ptmi : ptm;

    return _ptm(key, {
        context: {
            active: active.value,
            disabled: isStepDisabled.value
        }
    });
}

function onStepClick() {
    $pcStepper.updateValue(activeValue.value);
}

finishSetup({ $pcStepper, $pcStepList, $pcStepItem, active, activeValue, isStepDisabled, id, ariaControls, a11yAttrs, dataP, updateState, getPTOptions, onStepClick });

onMounted(() => {
    updateState();
});
onUpdated(() => {
    updateState();
});
</script>
