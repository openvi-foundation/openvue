<template>
    <Portal v-if="fullScreen">
        <div v-if="containerVisible" :ref="maskRef" :class="[cx('mask'), maskClass]" role="dialog" :aria-modal="fullScreen ? 'true' : undefined" v-bind="ptm('mask')">
            <transition name="p-galleria" @before-enter="onBeforeEnter" @enter="onEnter" @before-leave="onBeforeLeave" @leave="onLeave" @after-leave="onAfterLeave" appear v-bind="ptm('transition')">
                <GalleriaContent v-if="visible" :ref="containerRef" v-focustrap @mask-hide="maskHide" :templates="$slots" @activeitem-change="onActiveItemChange" :pt="pt" :unstyled="unstyled" v-bind="$props" />
            </transition>
        </div>
    </Portal>
    <GalleriaContent v-else :templates="$slots" @activeitem-change="onActiveItemChange" :pt="pt" :unstyled="unstyled" v-bind="$props" />
</template>

<script setup>
import { addClass, focus as _focus } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import FocusTrap from 'openvue/focustrap';
import GalleriaStyle from 'openvue/galleria/style';
import Portal from 'openvue/portal';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import { onBeforeUnmount, onUpdated, reactive, toRefs } from 'vue';
import { galleriaProps, galleriaEmits } from './BaseGalleria.js';
import GalleriaContent from './GalleriaContent.vue';

defineOptions({ name: 'Galleria', inheritAttrs: false, components: { GalleriaContent, Portal } });

const props = defineProps(galleriaProps);
const $state = reactive({});
const emit = defineEmits(galleriaEmits);
const { cx, ptm, isUnstyled, getPrimeVue, finishSetup } = useComponent({ name: 'Galleria', props, state: $state, style: GalleriaStyle, provides: ['$pcGalleria'] });
Object.assign($state, {
    containerVisible: props.visible,
    target: null
});
const { containerVisible, target } = toRefs($state);
const $fields = {
    container: undefined,
    mask: undefined,
    documentKeydownListener: undefined
};
const vFocustrap = toPlatformDirective(FocusTrap);

function onBeforeEnter(el) {
    ZIndex.set('modal', el, props.baseZIndex || getPrimeVue().config.zIndex.modal);
}

function onEnter(el) {
    $state.target = document.activeElement;
    $fields.mask.style.zIndex = String(parseInt(el.style.zIndex, 10) - 1);
    blockBodyScroll();
    focus();
    bindGlobalListeners();
}

function onBeforeLeave() {
    !isUnstyled.value && addClass($fields.mask, 'p-overlay-mask-leave-active');
}

function onLeave() {
    _focus($state.target);
    $state.target = null;
}

function onAfterLeave(el) {
    ZIndex.clear(el);
    $state.containerVisible = false;
    unblockBodyScroll();
    unbindGlobalListeners();
}

function onActiveItemChange(index) {
    if (props.activeIndex !== index) {
        emit('update:activeIndex', index);
    }
}

function maskHide() {
    emit('update:visible', false);
}

function containerRef(el) {
    $fields.container = el;
}

function maskRef(el) {
    $fields.mask = el;
}

function onKeyDown(event) {
    if (event.code === 'Escape') {
        maskHide();
    }
}

function bindDocumentKeyDownListener() {
    if (!$fields.documentKeydownListener) {
        $fields.documentKeydownListener = onKeyDown;
        window.document.addEventListener('keydown', $fields.documentKeydownListener);
    }
}

function unbindDocumentKeyDownListener() {
    if ($fields.documentKeydownListener) {
        window.document.removeEventListener('keydown', $fields.documentKeydownListener);
        $fields.documentKeydownListener = null;
    }
}

function bindGlobalListeners() {
    if (props.fullScreen) {
        bindDocumentKeyDownListener();
    }
}

function unbindGlobalListeners() {
    if (props.fullScreen) {
        unbindDocumentKeyDownListener();
    }
}

function focus() {
    let focusTarget = $fields.container.$el.querySelector('[autofocus]');

    if (focusTarget) {
        focusTarget.focus();
    }
}

finishSetup({
    onBeforeEnter,
    onEnter,
    onBeforeLeave,
    onLeave,
    onAfterLeave,
    onActiveItemChange,
    maskHide,
    containerRef,
    maskRef,
    onKeyDown,
    bindDocumentKeyDownListener,
    unbindDocumentKeyDownListener,
    bindGlobalListeners,
    unbindGlobalListeners,
    focus,
    $fields
});

onUpdated(() => {
    if (props.fullScreen && props.visible) {
        $state.containerVisible = props.visible;
    }
});
onBeforeUnmount(() => {
    if (props.fullScreen) {
        unblockBodyScroll();
    }

    $fields.mask = null;

    if ($fields.container) {
        ZIndex.clear($fields.container.$el || $fields.container);
        $fields.container = null;
    }
});
</script>
