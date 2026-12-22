<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot />
        <Badge v-bind="$props" :pt="ptm('pcBadge')" />
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import Badge from 'openvue/badge';
import OverlayBadgeStyle from 'openvue/overlaybadge/style';
import { computed } from 'vue';

defineOptions({ name: 'OverlayBadge', inheritAttrs: false, components: { Badge } });

const props = defineProps(Badge.props);
const { cx, ptm, ptmi, slots, finishSetup } = useComponent({ name: 'OverlayBadge', props, style: OverlayBadgeStyle, provides: ['$pcBadge', '$pcOverlayBadge'] });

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
