<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <slot></slot>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import TabsStyle from 'openvue/tabs/style';
import { reactive, toRefs, watch } from 'vue';
import { tabsProps, tabsEmits } from './BaseTabs.js';

defineOptions({ name: 'Tabs', inheritAttrs: false });

const props = defineProps(tabsProps);
const $state = reactive({});
const emit = defineEmits(tabsEmits);
const { cx, ptmi, register, finishSetup } = useComponent({ name: 'Tabs', props, state: $state, style: TabsStyle, provides: ['$pcTabs'] });
Object.assign($state, {
    d_value: props.value
});
const { d_value } = toRefs($state);

function updateValue(newValue) {
    if ($state.d_value !== newValue) {
        $state.d_value = newValue;
        emit('update:value', newValue);
    }
}

function isVertical() {
    return false;
}

register({ updateValue, isVertical });

watch(
    () => props.value,
    (newValue) => {
        $state.d_value = newValue;
    }
);

finishSetup();
</script>
