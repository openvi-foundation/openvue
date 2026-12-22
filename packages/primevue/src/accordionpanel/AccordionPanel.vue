<template>
    <component v-if="!asChild" :is="as" :class="cx('root')" v-bind="attrs">
        <slot></slot>
    </component>
    <slot v-else :class="cx('root')" :active="active" :a11yAttrs="a11yAttrs"></slot>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import AccordionPanelStyle from 'openvue/accordionpanel/style';
import { computed, inject, mergeProps } from 'vue';
import { accordionPanelProps } from './BaseAccordionPanel.js';

defineOptions({ name: 'AccordionPanel', inheritAttrs: false });

const props = defineProps(accordionPanelProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'AccordionPanel', props, style: AccordionPanelStyle, provides: ['$pcAccordionPanel'] });
const $pcAccordion = inject('$pcAccordion', undefined);

const active = computed(() => {
    return $pcAccordion.isItemActive(props.value);
});
const attrs = computed(() => {
    return mergeProps(a11yAttrs.value, ptmi('root', ptParams.value));
});
const a11yAttrs = computed(() => {
    return {
        'data-pc-name': 'accordionpanel',
        'data-p-disabled': props.disabled,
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

finishSetup({ $pcAccordion, active, attrs, a11yAttrs, ptParams });
</script>
