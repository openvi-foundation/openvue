<template>
    <transition name="p-scrolltop" appear @enter="onEnter" @after-leave="onAfterLeave" v-bind="ptm('transition')">
        <Button v-if="visible" :ref="containerRef" :class="cx('root')" @click="onClick" :aria-label="scrollTopAriaLabel" :unstyled="unstyled" v-bind="buttonProps" :pt="ptm('root')">
            <template #icon="slotProps">
                <slot name="icon" :class="cx('icon')">
                    <component :is="icon ? 'span' : 'ChevronUpIcon'" :class="[cx('icon'), icon, slotProps.class]" v-bind="ptm('root')['icon']" data-pc-section="icon" />
                </slot>
            </template>
        </Button>
    </transition>
</template>

<script setup>
import { getWindowScrollTop } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import ChevronUpIcon from '@openvue/icons/chevronup';
import Button from 'openvue/button';
import ScrollTopStyle from 'openvue/scrolltop/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { scrollTopProps } from './BaseScrollTop.js';

defineOptions({ name: 'ScrollTop', inheritAttrs: false, components: { ChevronUpIcon, Button } });

const props = defineProps(scrollTopProps);
const $state = reactive({});
const { cx, ptm, getPrimeVue, finishSetup } = useComponent({ name: 'ScrollTop', props, state: $state, style: ScrollTopStyle, provides: ['$pcScrollTop'] });
Object.assign($state, {
    visible: false
});
const { visible } = toRefs($state);
const $el = useRootElement();
const $fields = {
    scrollListener: undefined,
    container: undefined,
    overlay: undefined
};

const scrollTopAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.scrollTop : undefined;
});

function onClick() {
    let scrollElement = props.target === 'window' ? window : $el.value.parentElement;

    scrollElement.scroll({
        top: 0,
        behavior: props.behavior
    });
}

function checkVisibility(scrollY) {
    if (scrollY > props.threshold) $state.visible = true;
    else $state.visible = false;
}

function bindParentScrollListener() {
    $fields.scrollListener = () => {
        checkVisibility($el.value.parentElement.scrollTop);
    };

    $el.value.parentElement.addEventListener('scroll', $fields.scrollListener);
}

function bindDocumentScrollListener() {
    $fields.scrollListener = () => {
        checkVisibility(getWindowScrollTop());
    };

    window.addEventListener('scroll', $fields.scrollListener);
}

function unbindParentScrollListener() {
    if ($fields.scrollListener) {
        $el.value.parentElement.removeEventListener('scroll', $fields.scrollListener);
        $fields.scrollListener = null;
    }
}

function unbindDocumentScrollListener() {
    if ($fields.scrollListener) {
        window.removeEventListener('scroll', $fields.scrollListener);
        $fields.scrollListener = null;
    }
}

function onEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);
}

function onAfterLeave(el) {
    ZIndex.clear(el);
}

function containerRef(el) {
    $fields.container = el ? el.$el : undefined;
}

finishSetup({ scrollTopAriaLabel, onClick, checkVisibility, bindParentScrollListener, bindDocumentScrollListener, unbindParentScrollListener, unbindDocumentScrollListener, onEnter, onAfterLeave, containerRef, $fields });

onMounted(() => {
    if (props.target === 'window') bindDocumentScrollListener();
    else if (props.target === 'parent') bindParentScrollListener();
});
onBeforeUnmount(() => {
    if (props.target === 'window') unbindDocumentScrollListener();
    else if (props.target === 'parent') unbindParentScrollListener();

    if ($fields.container) {
        ZIndex.clear($fields.container);
        $fields.overlay = null;
    }
});
</script>
