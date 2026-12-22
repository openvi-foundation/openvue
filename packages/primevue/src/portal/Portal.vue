<template>
    <template v-if="inline">
        <slot></slot>
    </template>
    <template v-else-if="mounted">
        <Teleport :to="appendTo">
            <slot></slot>
        </Teleport>
    </template>
</template>

<script setup>
import { isClient } from '@openuxkit/utils/dom';
import { computed, onMounted, ref } from 'vue';

defineOptions({ name: 'Portal' });

const props = defineProps({
    appendTo: {
        type: [String, Object],
        default: 'body'
    },
    disabled: {
        type: Boolean,
        default: false
    }
});

const mounted = ref(false);
const inline = computed(() => props.disabled || props.appendTo === 'self');

onMounted(() => {
    mounted.value = isClient();
});
</script>
