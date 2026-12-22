<template>
    <div v-if="visible" :class="cx('root')" :aria-label="label" v-bind="ptmi('root')" :data-p="dataP">
        <slot>
            <img v-if="image" :src="image" v-bind="ptm('image')" :class="cx('image')" />
            <component v-else-if="$slots.icon" :is="$slots.icon" :class="cx('icon')" v-bind="ptm('icon')" />
            <span v-else-if="icon" :class="[cx('icon'), icon]" v-bind="ptm('icon')" />
            <div v-if="label !== null" :class="cx('label')" v-bind="ptm('label')">{{ label }}</div>
        </slot>
        <slot v-if="removable" name="removeicon" :removeCallback="close" :keydownCallback="onKeydown">
            <component :is="removeIcon ? 'span' : 'TimesCircleIcon'" :class="[cx('removeIcon'), removeIcon]" @click="close" @keydown="onKeydown" v-bind="ptm('removeIcon')"></component>
        </slot>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { useComponent } from '@openvue/core/usecomponent';
import TimesCircleIcon from '@openvue/icons/timescircle';
import ChipStyle from 'openvue/chip/style';
import { computed, reactive, toRefs } from 'vue';
import { chipProps, chipEmits } from './BaseChip.js';

defineOptions({ name: 'Chip', inheritAttrs: false, components: { TimesCircleIcon } });

const props = defineProps(chipProps);
const $state = reactive({});
const emit = defineEmits(chipEmits);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'Chip', props, state: $state, style: ChipStyle, provides: ['$pcChip'] });
Object.assign($state, {
    visible: true
});
const { visible } = toRefs($state);

const dataP = computed(() => {
    return cn({
        removable: props.removable
    });
});

function onKeydown(event) {
    if (event.key === 'Enter' || event.key === 'Backspace') {
        close(event);
    }
}

function close(event) {
    $state.visible = false;
    emit('remove', event);
}

finishSetup({ dataP, onKeydown, close });
</script>
