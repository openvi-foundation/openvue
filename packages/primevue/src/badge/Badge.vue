<template>
    <span :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
        <slot>{{ value }}</slot>
    </span>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import BadgeStyle from 'openvue/badge/style';
import { computed } from 'vue';
import { badgeProps } from './BaseBadge.js';

defineOptions({ name: 'Badge', inheritAttrs: false });

const props = defineProps(badgeProps);
const { cx, ptmi, slots, finishSetup } = useComponent({ name: 'Badge', props, style: BadgeStyle, provides: ['$pcBadge'] });

const dataP = computed(() =>
    cn({
        circle: props.value != null && String(props.value).length === 1,
        empty: props.value == null && !slots.default,
        [props.severity]: props.severity,
        [props.size]: props.size
    })
);

finishSetup({ dataP });
</script>
