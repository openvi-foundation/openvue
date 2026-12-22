<template>
    <Portal>
        <div v-if="containerVisible" :ref="maskRef" @mousedown="onMaskClick" :class="cx('mask')" :style="sx('mask', true, { position, modal })" :data-p="dataP" v-bind="ptm('mask')">
            <transition name="p-drawer" @enter="onEnter" @after-enter="onAfterEnter" @before-leave="onBeforeLeave" @leave="onLeave" @after-leave="onAfterLeave" appear v-bind="ptm('transition')">
                <div v-if="visible" :ref="containerRef" v-focustrap :class="cx('root')" :style="sx('root')" :role="modal ? 'dialog' : 'complementary'" :aria-modal="modal ? true : undefined" :data-p="dataP" v-bind="ptmi('root')">
                    <slot v-if="$slots.container" name="container" :closeCallback="hide"></slot>
                    <template v-else>
                        <div :ref="headerContainerRef" :class="cx('header')" v-bind="ptm('header')">
                            <slot name="header" :class="cx('title')">
                                <div v-if="header" :class="cx('title')" v-bind="ptm('title')">{{ header }}</div>
                            </slot>
                            <slot v-if="showCloseIcon" name="closebutton" :closeCallback="hide">
                                <Button
                                    :ref="closeButtonRef"
                                    type="button"
                                    :class="cx('pcCloseButton')"
                                    :aria-label="closeAriaLabel"
                                    :unstyled="unstyled"
                                    @click="hide"
                                    v-bind="closeButtonProps"
                                    :pt="ptm('pcCloseButton')"
                                    data-pc-group-section="iconcontainer"
                                >
                                    <template #icon="slotProps">
                                        <slot name="closeicon">
                                            <component :is="closeIcon ? 'span' : 'TimesIcon'" :class="[closeIcon, slotProps.class]" v-bind="ptm('pcCloseButton')['icon']"></component>
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                        </div>
                        <div :ref="contentRef" :class="cx('content')" v-bind="ptm('content')">
                            <slot></slot>
                        </div>
                        <div v-if="$slots.footer" :ref="footerContainerRef" :class="cx('footer')" v-bind="ptm('footer')">
                            <slot name="footer"> </slot>
                        </div>
                    </template>
                </div>
            </transition>
        </div>
    </Portal>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { addClass, focus as _focus } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import TimesIcon from '@openvue/icons/times';
import Button from 'openvue/button';
import DrawerStyle from 'openvue/drawer/style';
import FocusTrap from 'openvue/focustrap';
import Portal from 'openvue/portal';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import { computed, onBeforeUnmount, onUpdated, reactive, toRefs, watch } from 'vue';
import { drawerProps, drawerEmits } from './BaseDrawer.js';

defineOptions({ name: 'Drawer', inheritAttrs: false, components: { Button, Portal, TimesIcon } });

const props = defineProps(drawerProps);
const $state = reactive({});
const emit = defineEmits(drawerEmits);
const { cx, ptm, ptmi, sx, isUnstyled, $slots, getPrimeVue, register, finishSetup } = useComponent({ name: 'Drawer', props, state: $state, style: DrawerStyle, provides: ['$pcDrawer'] });
Object.assign($state, {
    containerVisible: props.visible
});
const { containerVisible } = toRefs($state);
const $fields = {
    container: undefined,
    mask: undefined,
    content: undefined,
    headerContainer: undefined,
    footerContainer: undefined,
    closeButton: undefined,
    outsideClickListener: undefined,
    documentKeydownListener: undefined
};
const vFocustrap = toPlatformDirective(FocusTrap);

const fullScreen = computed(() => {
    return props.position === 'full';
});
const closeAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.close : undefined;
});
const dataP = computed(() => {
    return cn({
        'full-screen': props.position === 'full',
        [props.position]: props.position,
        open: $state.containerVisible,
        modal: props.modal
    });
});

function hide() {
    emit('update:visible', false);
}

function onEnter() {
    emit('show');
    focus();
    bindDocumentKeyDownListener();

    if (props.autoZIndex) {
        ZIndex.set('modal', $fields.mask, props.baseZIndex || getPrimeVue().config.zIndex.modal);
    }
}

function onAfterEnter() {
    enableDocumentSettings();
    emit('after-show');
}

function onBeforeLeave() {
    if (props.modal) {
        !isUnstyled.value && addClass($fields.mask, 'p-overlay-mask-leave-active');
    }

    emit('before-hide');
}

function onLeave() {
    emit('hide');
}

function onAfterLeave() {
    if (props.autoZIndex) {
        ZIndex.clear($fields.mask);
    }

    unbindDocumentKeyDownListener();
    $state.containerVisible = false;
    disableDocumentSettings();
    emit('after-hide');
}

function onMaskClick(event) {
    if (props.dismissable && props.modal && $fields.mask === event.target) {
        hide();
    }
}

function focus() {
    const findFocusableElement = (container) => {
        return container && container.querySelector('[autofocus]');
    };

    let focusTarget = $slots.header && findFocusableElement($fields.headerContainer);

    if (!focusTarget) {
        focusTarget = $slots.default && findFocusableElement($fields.container);

        if (!focusTarget) {
            focusTarget = $slots.footer && findFocusableElement($fields.footerContainer);

            if (!focusTarget) {
                focusTarget = $fields.closeButton;
            }
        }
    }

    focusTarget && _focus(focusTarget);
}

function enableDocumentSettings() {
    if (props.dismissable && !props.modal) {
        bindOutsideClickListener();
    }

    if (props.blockScroll) {
        blockBodyScroll();
    }
}

function disableDocumentSettings() {
    unbindOutsideClickListener();

    if (props.blockScroll) {
        unblockBodyScroll();
    }
}

function onKeydown(event) {
    if (event.code === 'Escape' && props.closeOnEscape) {
        hide();
    }
}

function containerRef(el) {
    $fields.container = el;
}

function maskRef(el) {
    $fields.mask = el;
}

function contentRef(el) {
    $fields.content = el;
}

function headerContainerRef(el) {
    $fields.headerContainer = el;
}

function footerContainerRef(el) {
    $fields.footerContainer = el;
}

function closeButtonRef(el) {
    $fields.closeButton = el ? el.$el : undefined;
}

function bindDocumentKeyDownListener() {
    if (!$fields.documentKeydownListener) {
        $fields.documentKeydownListener = onKeydown;
        document.addEventListener('keydown', $fields.documentKeydownListener);
    }
}

function unbindDocumentKeyDownListener() {
    if ($fields.documentKeydownListener) {
        document.removeEventListener('keydown', $fields.documentKeydownListener);
        $fields.documentKeydownListener = null;
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if (isOutsideClicked(event)) {
                hide();
            }
        };

        document.addEventListener('click', $fields.outsideClickListener, true);
    }
}

function unbindOutsideClickListener() {
    if ($fields.outsideClickListener) {
        document.removeEventListener('click', $fields.outsideClickListener, true);
        $fields.outsideClickListener = null;
    }
}

function isOutsideClicked(event) {
    return $fields.container && !$fields.container.contains(event.target);
}

register({
    fullScreen,
    closeAriaLabel,
    dataP,
    hide,
    onEnter,
    onAfterEnter,
    onBeforeLeave,
    onLeave,
    onAfterLeave,
    onMaskClick,
    focus,
    enableDocumentSettings,
    disableDocumentSettings,
    onKeydown,
    containerRef,
    maskRef,
    contentRef,
    headerContainerRef,
    footerContainerRef,
    closeButtonRef,
    bindDocumentKeyDownListener,
    unbindDocumentKeyDownListener,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    isOutsideClicked,
    $fields
});

watch(
    () => props.dismissable,
    (newValue) => {
        if (newValue && !props.modal) {
            bindOutsideClickListener();
        } else {
            unbindOutsideClickListener();
        }
    }
);

finishSetup();

onUpdated(() => {
    if (props.visible) {
        $state.containerVisible = props.visible;
    }
});
onBeforeUnmount(() => {
    disableDocumentSettings();

    if ($fields.mask && props.autoZIndex) {
        ZIndex.clear($fields.mask);
    }

    $fields.container = null;
    $fields.mask = null;
});

defineExpose({ hide });
</script>
