<template>
    <div :class="cx('root')" :style="sx('root')" role="separator" :aria-orientation="layout" :data-p="dataP" v-bind="ptmi('root')">
        <div v-if="$slots.default" :class="cx('content')" :data-p="dataP" v-bind="ptm('content')">
            <slot></slot>
        </div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import DividerStyle from 'openvue/divider/style';
import { computed } from 'vue';
import { dividerProps } from './BaseDivider.js';

defineOptions({ name: 'Divider', inheritAttrs: false });

const props = defineProps(dividerProps);
const { cx, ptm, ptmi, sx, finishSetup } = useComponent({ name: 'Divider', props, style: DividerStyle, provides: ['$pcDivider'] });

const dataP = computed(() => {
    return cn({
        [props.align]: props.align,
        [props.layout]: props.layout,
        [props.type]: props.type
    });
});

finishSetup({ dataP });
</script>
