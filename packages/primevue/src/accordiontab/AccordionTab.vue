<template>
    <slot></slot>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import AccordionTabStyle from 'openvue/accordiontab/style';
import { onMounted } from 'vue';
import { accordionTabProps } from './BaseAccordionTab.js';

defineOptions({ name: 'AccordionTab', inheritAttrs: false });

const props = defineProps(accordionTabProps);
const { finishSetup } = useComponent({ name: 'AccordionTab', props, style: AccordionTabStyle, provides: ['$pcAccordionTab'] });

finishSetup();

onMounted(() => {
    console.warn('Deprecated since v4. Use the new structure of Accordion instead.');
});
</script>
