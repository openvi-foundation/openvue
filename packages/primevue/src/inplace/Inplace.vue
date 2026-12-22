<template>
    <div :class="cx('root')" aria-live="polite" v-bind="ptmi('root')">
        <div v-if="!d_active" ref="display" :class="cx('display')" :tabindex="$attrs.tabindex || '0'" role="button" @click="open" @keydown.enter="open" :data-p-disabled="disabled" v-bind="{ ...displayProps, ...ptm('display') }">
            <slot name="display"></slot>
        </div>
        <div v-else :class="cx('content')" v-bind="ptm('content')">
            <slot name="content" :closeCallback="close" />
        </div>
    </div>
</template>

<script setup>
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import InplaceStyle from 'openvue/inplace/style';
import { nextTick, reactive, toRefs, watch } from 'vue';
import { inplaceProps, inplaceEmits } from './BaseInplace.js';

defineOptions({ name: 'Inplace', inheritAttrs: false });

const props = defineProps(inplaceProps);
const $state = reactive({});
const emit = defineEmits(inplaceEmits);
const { cx, ptm, ptmi, register, finishSetup } = useComponent({ name: 'Inplace', props, state: $state, style: InplaceStyle, provides: ['$pcInplace'] });
Object.assign($state, {
    d_active: props.active
});
const { d_active } = toRefs($state);
const $refs = useTemplateRefs(['display']);

function open(event) {
    if (props.disabled) {
        return;
    }

    $state.d_active = true;

    emit('open', event);
    emit('update:active', true);
}

function close(event) {
    $state.d_active = false;

    emit('close', event);
    emit('update:active', false);

    nextTick(() => $refs.display?.focus());
}

register({ open, close });

watch(
    () => props.active,
    (newValue) => {
        $state.d_active = newValue;
    }
);

finishSetup();

defineExpose({ open, close });
</script>
