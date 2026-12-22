<template>
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" v-bind="pti()">
        <rect width="1" height="1" fill="currentColor" fill-opacity="0" />
    </svg>
</template>
<script setup>
import { baseIconProps, useIcon } from '@openvue/icons/useicon';

defineOptions({ name: 'BlankIcon' });

const props = defineProps(baseIconProps);
const { pti } = useIcon({ name: 'BlankIcon', props });
</script>
