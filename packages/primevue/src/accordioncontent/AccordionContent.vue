<template>
    <template v-if="!asChild">
        <transition name="p-collapsible" v-bind="ptm('transition', ptParams)">
            <component v-if="$pcAccordion.lazy ? $pcAccordionPanel.active : true" v-show="$pcAccordion.lazy ? true : $pcAccordionPanel.active" :is="as" :class="cx('root')" v-bind="attrs">
                <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper', ptParams)">
                    <div :class="cx('content')" v-bind="ptm('content', ptParams)">
                        <slot></slot>
                    </div>
                </div>
            </component>
        </transition>
    </template>
    <slot v-else :class="cx('root')" :active="$pcAccordionPanel.active" :a11yAttrs="a11yAttrs"></slot>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import AccordionContentStyle from 'openvue/accordioncontent/style';
import { computed, inject, mergeProps } from 'vue';
import { accordionContentProps } from './BaseAccordionContent.js';

defineOptions({ name: 'AccordionContent', inheritAttrs: false });

const props = defineProps(accordionContentProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'AccordionContent', props, style: AccordionContentStyle, provides: ['$pcAccordionContent'] });
const $pcAccordion = inject('$pcAccordion', undefined);
const $pcAccordionPanel = inject('$pcAccordionPanel', undefined);

const id = computed(() => {
    return `${$pcAccordion.$id}_accordioncontent_${$pcAccordionPanel.value}`;
});
const ariaLabelledby = computed(() => {
    return `${$pcAccordion.$id}_accordionheader_${$pcAccordionPanel.value}`;
});
const attrs = computed(() => {
    return mergeProps(a11yAttrs.value, ptmi('root', ptParams.value));
});
const a11yAttrs = computed(() => {
    return {
        id: id.value,
        role: 'region',
        'aria-labelledby': ariaLabelledby.value,
        'data-pc-name': 'accordioncontent',
        'data-p-active': $pcAccordionPanel.active
    };
});
const ptParams = computed(() => {
    return {
        context: {
            active: $pcAccordionPanel.active
        }
    };
});

finishSetup({ $pcAccordion, $pcAccordionPanel, id, ariaLabelledby, attrs, a11yAttrs, ptParams });
</script>
