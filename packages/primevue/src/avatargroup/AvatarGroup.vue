<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot></slot>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import AvatarGroupStyle from 'openvue/avatargroup/style';
import { avatarGroupProps } from './BaseAvatarGroup.js';

defineOptions({ name: 'AvatarGroup', inheritAttrs: false });

const props = defineProps(avatarGroupProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'AvatarGroup', props, style: AvatarGroupStyle, provides: ['$pcAvatarGroup'] });

finishSetup();
</script>
