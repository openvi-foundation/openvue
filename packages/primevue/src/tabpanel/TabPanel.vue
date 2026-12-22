<template>
    <slot v-if="!$pcTabs"></slot>
    <template v-else>
        <template v-if="!asChild">
            <component v-if="$pcTabs?.lazy ? active : true" v-show="$pcTabs?.lazy ? true : active" :is="as" :class="cx('root')" v-bind="attrs">
                <slot></slot>
            </component>
        </template>

        <slot v-else :class="cx('root')" :active="active" :a11yAttrs="a11yAttrs"></slot>
    </template>
</template>

<script setup>
import { equals } from '@openuxkit/utils/object';
import { useComponent } from '@openvue/core/usecomponent';
import TabPanelStyle from 'openvue/tabpanel/style';
import { computed, inject, mergeProps } from 'vue';
import { tabPanelProps } from './BaseTabPanel.js';

defineOptions({ name: 'TabPanel', inheritAttrs: false });

const props = defineProps(tabPanelProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'TabPanel', props, style: TabPanelStyle, provides: ['$pcTabPanel'] });
const $pcTabs = inject('$pcTabs', undefined);

const active = computed(() => {
    return equals($pcTabs?.d_value, props.value);
});
const id = computed(() => {
    return `${$pcTabs?.$id}_tabpanel_${props.value}`;
});
const ariaLabelledby = computed(() => {
    return `${$pcTabs?.$id}_tab_${props.value}`;
});
const attrs = computed(() => {
    return mergeProps(a11yAttrs.value, ptmi('root', ptParams.value));
});
const a11yAttrs = computed(() => {
    return {
        id: id.value,
        tabindex: $pcTabs?.tabindex,
        role: 'tabpanel',
        'aria-labelledby': ariaLabelledby.value,
        'data-pc-name': 'tabpanel',
        'data-p-active': active.value
    };
});
const ptParams = computed(() => {
    return {
        context: {
            active: active.value
        }
    };
});

finishSetup({ $pcTabs, active, id, ariaLabelledby, attrs, a11yAttrs, ptParams });
</script>
