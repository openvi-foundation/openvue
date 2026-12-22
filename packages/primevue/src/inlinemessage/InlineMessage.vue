<template>
    <div role="alert" aria-live="assertive" aria-atomic="true" :class="cx('root')" v-bind="ptmi('root')">
        <slot name="icon">
            <component :is="icon ? 'span' : iconComponent" :class="cx('icon')" v-bind="ptm('icon')"></component>
        </slot>
        <div v-if="$slots.default" :class="cx('text')" v-bind="ptm('text')">
            <slot></slot>
        </div>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import CheckIcon from '@openvue/icons/check';
import ExclamationTriangleIcon from '@openvue/icons/exclamationtriangle';
import InfoCircleIcon from '@openvue/icons/infocircle';
import TimesCircleIcon from '@openvue/icons/timescircle';
import InlineMessageStyle from 'openvue/inlinemessage/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { inlineMessageProps } from './BaseInlineMessage.js';

defineOptions({ name: 'InlineMessage', inheritAttrs: false });

const props = defineProps(inlineMessageProps);
const $state = reactive({});
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'InlineMessage', props, state: $state, style: InlineMessageStyle, provides: ['$pcInlineMessage'] });
Object.assign($state, {
    visible: true
});
const { visible } = toRefs($state);
const $fields = {
    timeout: undefined
};

const iconComponent = computed(() => {
    return {
        info: InfoCircleIcon,
        success: CheckIcon,
        warn: ExclamationTriangleIcon,
        error: TimesCircleIcon
    }[props.severity];
});

finishSetup({ iconComponent, $fields });

onMounted(() => {
    $fields.timeout = setTimeout(() => {
        $state.visible = false;
    }, 0);
});
onBeforeUnmount(() => clearTimeout($fields.timeout));
</script>
