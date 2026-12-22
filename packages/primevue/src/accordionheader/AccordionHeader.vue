<template>
    <component v-if="!asChild" :is="as" v-ripple :data-p="dataP" :class="cx('root')" @click="onClick" v-bind="attrs">
        <slot :active="$pcAccordionPanel.active"></slot>
        <slot name="toggleicon" :active="$pcAccordionPanel.active" :class="cx('toggleicon')">
            <component
                v-if="$pcAccordionPanel.active"
                :is="$pcAccordion.$slots.collapseicon ? $pcAccordion.$slots.collapseicon : $pcAccordion.collapseIcon ? 'span' : 'ChevronUpIcon'"
                :class="[$pcAccordion.collapseIcon, cx('toggleicon')]"
                aria-hidden="true"
                v-bind="ptm('toggleicon', ptParams)"
            ></component>
            <component
                v-else
                :is="$pcAccordion.$slots.expandicon ? $pcAccordion.$slots.expandicon : $pcAccordion.expandIcon ? 'span' : 'ChevronDownIcon'"
                :class="[$pcAccordion.expandIcon, cx('toggleicon')]"
                aria-hidden="true"
                v-bind="ptm('toggleicon', ptParams)"
            ></component>
        </slot>
    </component>
    <slot v-else :class="cx('root')" :active="$pcAccordionPanel.active" :a11yAttrs="a11yAttrs" :onClick="onClick"></slot>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { findSingle, focus, getAttribute } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronUpIcon from '@openvue/icons/chevronup';
import AccordionHeaderStyle from 'openvue/accordionheader/style';
import Ripple from 'openvue/ripple';
import { computed, inject, mergeProps } from 'vue';
import { accordionHeaderProps } from './BaseAccordionHeader.js';

defineOptions({ name: 'AccordionHeader', inheritAttrs: false, components: { ChevronUpIcon, ChevronDownIcon } });

const props = defineProps(accordionHeaderProps);
const { cx, ptm, ptmi, finishSetup } = useComponent({ name: 'AccordionHeader', props, style: AccordionHeaderStyle, provides: ['$pcAccordionHeader'] });
const $pcAccordion = inject('$pcAccordion', undefined);
const $pcAccordionPanel = inject('$pcAccordionPanel', undefined);
const vRipple = toPlatformDirective(Ripple);

const id = computed(() => {
    return `${$pcAccordion.$id}_accordionheader_${$pcAccordionPanel.value}`;
});
const ariaControls = computed(() => {
    return `${$pcAccordion.$id}_accordioncontent_${$pcAccordionPanel.value}`;
});
const attrs = computed(() => {
    return mergeProps(asAttrs.value, a11yAttrs.value, ptmi('root', ptParams.value));
});
const asAttrs = computed(() => {
    return props.as === 'BUTTON' ? { type: 'button', disabled: $pcAccordionPanel.disabled } : undefined;
});
const a11yAttrs = computed(() => {
    return {
        id: id.value,
        tabindex: $pcAccordion.tabindex,
        'aria-expanded': $pcAccordionPanel.active,
        'aria-controls': ariaControls.value,
        'data-pc-name': 'accordionheader',
        'data-p-disabled': $pcAccordionPanel.disabled,
        'data-p-active': $pcAccordionPanel.active,
        onFocus: onFocus,
        onKeydown: onKeydown
    };
});
const ptParams = computed(() => {
    return {
        context: {
            active: $pcAccordionPanel.active
        }
    };
});
const dataP = computed(() => {
    return cn({
        active: $pcAccordionPanel.active
    });
});

function onFocus() {
    $pcAccordion.selectOnFocus && changeActiveValue();
}

function onClick() {
    !$pcAccordion.selectOnFocus && changeActiveValue();
}

function onKeydown(event) {
    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event);
            break;

        case 'Home':
            onHomeKey(event);
            break;

        case 'End':
            onEndKey(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            onEnterKey(event);
            break;

        default:
            break;
    }
}

function onArrowDownKey(event) {
    const nextPanel = findNextPanel(findPanel(event.currentTarget));

    nextPanel ? changeFocusedPanel(event, nextPanel) : onHomeKey(event);
    event.preventDefault();
}

function onArrowUpKey(event) {
    const prevPanel = findPrevPanel(findPanel(event.currentTarget));

    prevPanel ? changeFocusedPanel(event, prevPanel) : onEndKey(event);
    event.preventDefault();
}

function onHomeKey(event) {
    const firstPanel = findFirstPanel();

    changeFocusedPanel(event, firstPanel);
    event.preventDefault();
}

function onEndKey(event) {
    const lastPanel = findLastPanel();

    changeFocusedPanel(event, lastPanel);
    event.preventDefault();
}

function onEnterKey(event) {
    changeActiveValue();
    event.preventDefault();
}

function findPanel(headerElement) {
    return headerElement?.closest('[data-pc-name="accordionpanel"]');
}

function findHeader(panelElement) {
    return findSingle(panelElement, '[data-pc-name="accordionheader"]');
}

function findNextPanel(panelElement, selfCheck = false) {
    const element = selfCheck ? panelElement : panelElement.nextElementSibling;

    return element ? (getAttribute(element, 'data-p-disabled') ? findNextPanel(element) : findHeader(element)) : null;
}

function findPrevPanel(panelElement, selfCheck = false) {
    const element = selfCheck ? panelElement : panelElement.previousElementSibling;

    return element ? (getAttribute(element, 'data-p-disabled') ? findPrevPanel(element) : findHeader(element)) : null;
}

function findFirstPanel() {
    return findNextPanel($pcAccordion.$el.firstElementChild, true);
}

function findLastPanel() {
    return findPrevPanel($pcAccordion.$el.lastElementChild, true);
}

function changeActiveValue() {
    $pcAccordion.updateValue($pcAccordionPanel.value);
}

function changeFocusedPanel(event, element) {
    focus(findHeader(element));
}

finishSetup({
    $pcAccordion,
    $pcAccordionPanel,
    id,
    ariaControls,
    attrs,
    asAttrs,
    a11yAttrs,
    ptParams,
    dataP,
    onFocus,
    onClick,
    onKeydown,
    onArrowDownKey,
    onArrowUpKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    findPanel,
    findHeader,
    findNextPanel,
    findPrevPanel,
    findFirstPanel,
    findLastPanel,
    changeActiveValue,
    changeFocusedPanel
});
</script>
