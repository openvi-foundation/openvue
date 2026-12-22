<template>
    <component v-if="!asChild" :is="as" v-ripple :class="cx('root')" :data-p="dataP" @click="onClick" v-bind="attrs">
        <slot></slot>
    </component>
    <slot v-else :dataP="dataP" :class="cx('root')" :active="active" :a11yAttrs="a11yAttrs" :onClick="onClick"></slot>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { findSingle, focus, getAttribute } from '@openuxkit/utils/dom';
import { equals } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import Ripple from 'openvue/ripple';
import TabStyle from 'openvue/tab/style';
import { computed, inject, mergeProps } from 'vue';
import { tabProps } from './BaseTab.js';

defineOptions({ name: 'Tab', inheritAttrs: false });

const props = defineProps(tabProps);
const { cx, ptmi, finishSetup } = useComponent({ name: 'Tab', props, style: TabStyle, provides: ['$pcTab'] });
const $pcTabs = inject('$pcTabs', undefined);
const $pcTabList = inject('$pcTabList', undefined);
const vRipple = toPlatformDirective(Ripple);

const active = computed(() => {
    return equals($pcTabs?.d_value, props.value);
});
const id = computed(() => {
    return `${$pcTabs?.$id}_tab_${props.value}`;
});
const ariaControls = computed(() => {
    return `${$pcTabs?.$id}_tabpanel_${props.value}`;
});
const attrs = computed(() => {
    return mergeProps(asAttrs.value, a11yAttrs.value, ptmi('root', ptParams.value));
});
const asAttrs = computed(() => {
    return props.as === 'BUTTON' ? { type: 'button', disabled: props.disabled } : undefined;
});
const a11yAttrs = computed(() => {
    return {
        id: id.value,
        tabindex: active.value ? $pcTabs.tabindex : -1,
        role: 'tab',
        'aria-selected': active.value,
        'aria-controls': ariaControls.value,
        'data-pc-name': 'tab',
        'data-p-disabled': props.disabled,
        'data-p-active': active.value,
        onFocus: onFocus,
        onKeydown: onKeydown
    };
});
const ptParams = computed(() => {
    return {
        context: {
            active: active.value
        }
    };
});
const dataP = computed(() => {
    return cn({
        active: active.value
    });
});

function onFocus() {
    $pcTabs.selectOnFocus && changeActiveValue();
}

function onClick() {
    changeActiveValue();
}

function onKeydown(event) {
    switch (event.code) {
        case 'ArrowRight':
            onArrowRightKey(event);
            break;

        case 'ArrowLeft':
            onArrowLeftKey(event);
            break;

        case 'Home':
            onHomeKey(event);
            break;

        case 'End':
            onEndKey(event);
            break;

        case 'PageDown':
            onPageDownKey(event);
            break;

        case 'PageUp':
            onPageUpKey(event);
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

function onArrowRightKey(event) {
    const nextTab = findNextTab(event.currentTarget);

    nextTab ? changeFocusedTab(event, nextTab) : onHomeKey(event);
    event.preventDefault();
}

function onArrowLeftKey(event) {
    const prevTab = findPrevTab(event.currentTarget);

    prevTab ? changeFocusedTab(event, prevTab) : onEndKey(event);
    event.preventDefault();
}

function onHomeKey(event) {
    const firstTab = findFirstTab();

    changeFocusedTab(event, firstTab);
    event.preventDefault();
}

function onEndKey(event) {
    const lastTab = findLastTab();

    changeFocusedTab(event, lastTab);
    event.preventDefault();
}

function onPageDownKey(event) {
    scrollInView(findLastTab());
    event.preventDefault();
}

function onPageUpKey(event) {
    scrollInView(findFirstTab());
    event.preventDefault();
}

function onEnterKey(event) {
    changeActiveValue();
}

function findNextTab(tabElement, selfCheck = false) {
    const element = selfCheck ? tabElement : tabElement.nextElementSibling;

    return element ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar' ? findNextTab(element) : findSingle(element, '[data-pc-name="tab"]')) : null;
}

function findPrevTab(tabElement, selfCheck = false) {
    const element = selfCheck ? tabElement : tabElement.previousElementSibling;

    return element ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar' ? findPrevTab(element) : findSingle(element, '[data-pc-name="tab"]')) : null;
}

function findFirstTab() {
    return findNextTab($pcTabList.$refs.tabs.firstElementChild, true);
}

function findLastTab() {
    return findPrevTab($pcTabList.$refs.tabs.lastElementChild, true);
}

function changeActiveValue() {
    $pcTabs.updateValue(props.value);
}

function changeFocusedTab(event, element) {
    focus(element);
    scrollInView(element);
}

function scrollInView(element) {
    element?.scrollIntoView?.({ block: 'nearest' });
}

finishSetup({
    $pcTabs,
    $pcTabList,
    active,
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
    onArrowRightKey,
    onArrowLeftKey,
    onHomeKey,
    onEndKey,
    onPageDownKey,
    onPageUpKey,
    onEnterKey,
    findNextTab,
    findPrevTab,
    findFirstTab,
    findLastTab,
    changeActiveValue,
    changeFocusedTab,
    scrollInView
});
</script>
