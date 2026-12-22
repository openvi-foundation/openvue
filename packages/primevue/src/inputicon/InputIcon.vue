<template>
    <span :class="containerClass" v-bind="ptmi('root')" aria-hidden="true">
        <slot />
    </span>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import InputIconStyle from 'openvue/inputicon/style';
import { computed } from 'vue';
import { inputIconProps } from './BaseInputIcon.js';

defineOptions({ name: 'InputIcon', inheritAttrs: false });

const props = defineProps(inputIconProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'InputIcon', props, style: InputIconStyle, provides: ['$pcInputIcon'] });

const containerClass = computed(() => {
    return [cx('root'), props.class];
});

finishSetup({ containerClass });
</script>
