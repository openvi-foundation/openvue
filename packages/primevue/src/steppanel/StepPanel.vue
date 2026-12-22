<template>
    <template v-if="isVertical">
        <template v-if="!asChild">
            <transition name="p-collapsible" v-bind="ptm('transition')">
                <component v-show="active" :is="as" :id="id" :class="cx('root')" role="tabpanel" :aria-controls="ariaControls" :data-p="dataP" v-bind="getPTOptions('root')">
                    <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper', ptParams)">
                        <StepperSeparator v-if="isSeparatorVisible" :data-p="dataP" />
                        <div :class="cx('content')" :data-p="dataP" v-bind="getPTOptions('content')">
                            <slot :active="active" :activateCallback="(val) => updateValue(val)" />
                        </div>
                    </div>
                </component>
            </transition>
        </template>
        <slot v-else :active="active" :a11yAttrs="a11yAttrs" :activateCallback="(val) => updateValue(val)" />
    </template>
    <template v-else>
        <template v-if="!asChild">
            <component v-show="active" :is="as" :id="id" :class="cx('root')" role="tabpanel" :aria-controls="ariaControls" v-bind="getPTOptions('root')">
                <slot :active="active" :activateCallback="(val) => updateValue(val)" />
            </component>
        </template>
        <slot v-else-if="asChild && active" :active="active" :a11yAttrs="a11yAttrs" :activateCallback="(val) => updateValue(val)" />
    </template>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { find, findSingle } from '@openuxkit/utils/dom';
import { findIndexInList } from '@openuxkit/utils/object';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import StepPanelStyle from 'openvue/steppanel/style';
import { computed, inject, onMounted, onUpdated, reactive, toRefs } from 'vue';
import StepperSeparator from '../stepper/StepperSeparator.vue';
import { stepPanelProps } from './BaseStepPanel.js';

defineOptions({ name: 'StepPanel', inheritAttrs: false, components: { StepperSeparator } });

const props = defineProps(stepPanelProps);
const $state = reactive({});
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'StepPanel', props, state: $state, style: StepPanelStyle, provides: ['$pcStepPanel'] });
Object.assign($state, {
    isSeparatorVisible: false
});
const { isSeparatorVisible } = toRefs($state);
const $el = useRootElement();
const $pcStepper = inject('$pcStepper', null);
const $pcStepItem = inject('$pcStepItem', null);
const $pcStepList = inject('$pcStepList', null);

const active = computed(() => {
    let activeValue = !!$pcStepItem ? $pcStepItem?.value : props.value;

    return activeValue === $pcStepper?.d_value;
});
const isVertical = computed(() => {
    return !!$pcStepItem;
});
const activeValue = computed(() => {
    return isVertical.value ? $pcStepItem?.value : props.value;
});
const id = computed(() => {
    return `${$pcStepper?.$id}_steppanel_${activeValue.value}`;
});
const ariaControls = computed(() => {
    return `${$pcStepper?.$id}_step_${activeValue.value}`;
});
const a11yAttrs = computed(() => {
    return {
        id: id.value,
        role: 'tabpanel',
        'aria-controls': ariaControls.value,
        'data-pc-name': 'steppanel',
        'data-p-active': active.value
    };
});
const ptParams = computed(() => {
    return {
        context: {
            active: active.value
        }
    };
});
const dataP = computed(() => {
    return cn({
        vertical: $pcStepItem != null
    });
});

function updateSeparator() {
    if ($el.value) {
        let stepElements = find($pcStepper.$el, '[data-pc-name="step"]');
        let stepPanelEl = findSingle(isVertical.value ? $pcStepItem?.$el : $pcStepList?.$el, '[data-pc-name="step"]');
        let stepPanelIndex = findIndexInList(stepPanelEl, stepElements);

        $state.isSeparatorVisible = isVertical.value && stepPanelIndex !== stepElements.length - 1;
    }
}

function getPTOptions(key) {
    const _ptm = key === 'root' ? ptmi : ptm;

    return _ptm(key, {
        context: {
            active: active.value
        }
    });
}

function updateValue(val) {
    $pcStepper.updateValue(val);
}

finishSetup({ $pcStepper, $pcStepItem, $pcStepList, active, isVertical, activeValue, id, ariaControls, a11yAttrs, ptParams, dataP, updateSeparator, getPTOptions, updateValue });

onMounted(() => {
    updateSeparator();
});
onUpdated(() => {
    updateSeparator();
});
</script>
