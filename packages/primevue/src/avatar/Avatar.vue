<template>
    <div :class="cx('root')" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="ptmi('root')" :data-p="dataP">
        <slot>
            <span v-if="label" :class="cx('label')" v-bind="ptm('label')" :data-p="dataP">{{ label }}</span>
            <component v-else-if="$slots.icon" :is="$slots.icon" :class="cx('icon')" />
            <span v-else-if="icon" :class="[cx('icon'), icon]" v-bind="ptm('icon')" :data-p="dataP" />
            <img v-else-if="image" :src="image" :alt="ariaLabel" @error="onError" v-bind="ptm('image')" :data-p="dataP" />
        </slot>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import AvatarStyle from 'openvue/avatar/style';
import { computed } from 'vue';
import { avatarProps, avatarEmits } from './BaseAvatar.js';

defineOptions({ name: 'Avatar', inheritAttrs: false });

const props = defineProps(avatarProps);
const emit = defineEmits(avatarEmits);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Avatar', props, style: AvatarStyle, provides: ['$pcAvatar'] });

const dataP = computed(() => {
    return cn({
        [props.shape]: props.shape,
        [props.size]: props.size
    });
});

function onError(event) {
    emit('error', event);
}

finishSetup({ dataP, onError });
</script>
