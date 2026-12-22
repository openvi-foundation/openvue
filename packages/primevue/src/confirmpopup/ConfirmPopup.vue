<template>
    <Portal>
        <transition name="p-anchored-overlay" @enter="onEnter" @after-enter="onAfterEnter" @leave="onLeave" @after-leave="onAfterLeave" v-bind="ptm('transition')">
            <div v-if="visible" :ref="containerRef" v-focustrap role="alertdialog" :class="cx('root')" :aria-modal="visible" @click="onOverlayClick" @keydown="onOverlayKeydown" v-bind="ptmi('root')">
                <slot v-if="$slots.container" name="container" :message="confirmation" :acceptCallback="accept" :rejectCallback="reject"></slot>
                <template v-else>
                    <template v-if="!$slots.message">
                        <div :class="cx('content')" v-bind="ptm('content')">
                            <slot name="icon">
                                <component v-if="$slots.icon" :is="$slots.icon" :class="cx('icon')" />
                                <span v-else-if="confirmation.icon" :class="[confirmation.icon, cx('icon')]" v-bind="ptm('icon')" />
                            </slot>
                            <span :class="cx('message')" v-bind="ptm('message')">{{ confirmation.message }}</span>
                        </div>
                    </template>
                    <component v-else :is="$slots.message" :message="confirmation"></component>
                    <div :class="cx('footer')" v-bind="ptm('footer')">
                        <Button
                            :class="[cx('pcRejectButton'), confirmation.rejectClass]"
                            :autofocus="autoFocusReject"
                            :unstyled="unstyled"
                            :size="confirmation.rejectProps?.size || 'small'"
                            :text="confirmation.rejectProps?.text || false"
                            @click="reject()"
                            @keydown="onRejectKeydown"
                            v-bind="confirmation.rejectProps"
                            :label="rejectLabel"
                            :pt="ptm('pcRejectButton')"
                        >
                            <template v-if="rejectIcon || $slots.rejecticon" #icon="iconProps">
                                <slot name="rejecticon">
                                    <span :class="[rejectIcon, iconProps.class]" v-bind="ptm('pcRejectButton')['icon']" data-pc-section="rejectbuttonicon" />
                                </slot>
                            </template>
                        </Button>
                        <Button
                            :class="[cx('pcAcceptButton'), confirmation.acceptClass]"
                            :autofocus="autoFocusAccept"
                            :unstyled="unstyled"
                            :size="confirmation.acceptProps?.size || 'small'"
                            @click="accept()"
                            @keydown="onAcceptKeydown"
                            v-bind="confirmation.acceptProps"
                            :label="acceptLabel"
                            :pt="ptm('pcAcceptButton')"
                        >
                            <template v-if="acceptIcon || $slots.accepticon" #icon="iconProps">
                                <slot name="accepticon">
                                    <span :class="[acceptIcon, iconProps.class]" v-bind="ptm('pcAcceptButton')['icon']" data-pc-section="acceptbuttonicon" />
                                </slot>
                            </template>
                        </Button>
                    </div>
                </template>
            </div>
        </transition>
    </Portal>
</template>

<script setup>
import { $dt } from '@openuxkit/styled';
import { absolutePosition, addClass, focus as _focus, getOffset, isTouchDevice } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import Button from 'openvue/button';
import ConfirmationEventBus from 'openvue/confirmationeventbus';
import ConfirmPopupStyle from 'openvue/confirmpopup/style';
import FocusTrap from 'openvue/focustrap';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { confirmPopupProps } from './BaseConfirmPopup.js';

defineOptions({ name: 'ConfirmPopup', inheritAttrs: false, components: { Button, Portal } });

const props = defineProps(confirmPopupProps);
const $state = reactive({});
const { cx, ptm, ptmi, isUnstyled, getPrimeVue, finishSetup } = useComponent({ name: 'ConfirmPopup', props, state: $state, style: ConfirmPopupStyle, provides: ['$pcConfirmPopup'] });
Object.assign($state, {
    visible: false,
    confirmation: null,
    autoFocusAccept: null,
    autoFocusReject: null,
    target: null
});
const { visible, confirmation, autoFocusAccept, autoFocusReject, target } = toRefs($state);
const $el = useRootElement();
const $fields = {
    outsideClickListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    container: undefined,
    confirmListener: undefined,
    closeListener: undefined
};
const vFocustrap = toPlatformDirective(FocusTrap);

const message = computed(() => {
    return $state.confirmation ? $state.confirmation.message : null;
});
const acceptLabel = computed(() => {
    if ($state.confirmation) {
        const confirmation = $state.confirmation;

        return confirmation.acceptLabel || confirmation.acceptProps?.label || getPrimeVue().config.locale.accept;
    }

    return getPrimeVue().config.locale.accept;
});
const rejectLabel = computed(() => {
    if ($state.confirmation) {
        const confirmation = $state.confirmation;

        return confirmation.rejectLabel || confirmation.rejectProps?.label || getPrimeVue().config.locale.reject;
    }

    return getPrimeVue().config.locale.reject;
});
const acceptIcon = computed(() => {
    return $state.confirmation ? $state.confirmation.acceptIcon : $state.confirmation?.acceptProps ? $state.confirmation.acceptProps.icon : null;
});
const rejectIcon = computed(() => {
    return $state.confirmation ? $state.confirmation.rejectIcon : $state.confirmation?.rejectProps ? $state.confirmation.rejectProps.icon : null;
});

function accept() {
    if ($state.confirmation.accept) {
        $state.confirmation.accept();
    }

    $state.visible = false;
}

function reject() {
    if ($state.confirmation.reject) {
        $state.confirmation.reject();
    }

    $state.visible = false;
}

function onHide() {
    if ($state.confirmation.onHide) {
        $state.confirmation.onHide();
    }

    $state.visible = false;
}

function onAcceptKeydown(event) {
    if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
        accept();
        _focus($state.target);
        event.preventDefault();
    }
}

function onRejectKeydown(event) {
    if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
        reject();
        _focus($state.target);
        event.preventDefault();
    }
}

function onEnter(el) {
    $state.autoFocusAccept = $state.confirmation.defaultFocus === undefined || $state.confirmation.defaultFocus === 'accept' ? true : false;
    $state.autoFocusReject = $state.confirmation.defaultFocus === 'reject' ? true : false;

    $state.target = $state.target || document.activeElement;

    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();

    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);
    OverlayRegistry.register(el, $state.target || $el.value);
}

function onAfterEnter() {
    focus();
}

function onLeave(el) {
    OverlayRegistry.unregister(el);
    $state.autoFocusAccept = null;
    $state.autoFocusReject = null;

    _focus($state.target);
    $state.target = null;

    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();
}

function onAfterLeave(el) {
    ZIndex.clear(el);
}

function alignOverlay() {
    absolutePosition($fields.container, $state.target, false);

    const containerOffset = getOffset($fields.container);
    const targetOffset = getOffset($state.target);
    let arrowLeft = 0;

    if (containerOffset.left < targetOffset.left) {
        arrowLeft = targetOffset.left - containerOffset.left;
    }

    $fields.container.style.setProperty($dt('confirmpopup.arrow.left').name, `${arrowLeft}px`);

    if (containerOffset.top < targetOffset.top) {
        $fields.container.setAttribute('data-p-confirmpopup-flipped', 'true');
        !isUnstyled.value && addClass($fields.container, 'p-confirmpopup-flipped');
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.visible && $fields.container && !$fields.container.contains(event.target) && !isTargetClicked(event)) {
                if ($state.confirmation.onHide) {
                    $state.confirmation.onHide();
                }

                $state.visible = false;
            } else {
                alignOverlay();
            }
        };

        document.addEventListener('click', $fields.outsideClickListener);
    }
}

function unbindOutsideClickListener() {
    if ($fields.outsideClickListener) {
        document.removeEventListener('click', $fields.outsideClickListener);
        $fields.outsideClickListener = null;
    }
}

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($state.target, () => {
            if ($state.visible) {
                $state.visible = false;
            }
        });
    }

    $fields.scrollHandler.bindScrollListener();
}

function unbindScrollListener() {
    if ($fields.scrollHandler) {
        $fields.scrollHandler.unbindScrollListener();
    }
}

function bindResizeListener() {
    if (!$fields.resizeListener) {
        $fields.resizeListener = () => {
            if ($state.visible && !isTouchDevice()) {
                $state.visible = false;
            }
        };

        window.addEventListener('resize', $fields.resizeListener);
    }
}

function unbindResizeListener() {
    if ($fields.resizeListener) {
        window.removeEventListener('resize', $fields.resizeListener);
        $fields.resizeListener = null;
    }
}

function focus() {
    let focusTarget = $fields.container.querySelector('[autofocus]');

    if (focusTarget) {
        focusTarget.focus({ preventScroll: true }); // Firefox requires preventScroll
    }
}

function isTargetClicked(event) {
    return $state.target && ($state.target === event.target || $state.target.contains(event.target));
}

function containerRef(el) {
    $fields.container = el;
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $state.target
    });
}

function onOverlayKeydown(event) {
    if (event.code === 'Escape') {
        ConfirmationEventBus.emit('close', $fields.closeListener);
        _focus($state.target);
    }
}

finishSetup({
    message,
    acceptLabel,
    rejectLabel,
    acceptIcon,
    rejectIcon,
    accept,
    reject,
    onHide,
    onAcceptKeydown,
    onRejectKeydown,
    onEnter,
    onAfterEnter,
    onLeave,
    onAfterLeave,
    alignOverlay,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    focus,
    isTargetClicked,
    containerRef,
    onOverlayClick,
    onOverlayKeydown,
    $fields
});

onMounted(() => {
    $fields.confirmListener = (options) => {
        if (!options) {
            return;
        }

        if (options.group === props.group) {
            $state.confirmation = options;
            $state.target = options.target;

            if ($state.confirmation.onShow) {
                $state.confirmation.onShow();
            }

            $state.visible = true;
        }
    };

    $fields.closeListener = () => {
        $state.visible = false;
        $state.confirmation = null;
    };

    ConfirmationEventBus.on('confirm', $fields.confirmListener);
    ConfirmationEventBus.on('close', $fields.closeListener);
});
onBeforeUnmount(() => {
    ConfirmationEventBus.off('confirm', $fields.confirmListener);
    ConfirmationEventBus.off('close', $fields.closeListener);

    unbindOutsideClickListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    unbindResizeListener();

    if ($fields.container) {
        OverlayRegistry.unregister($fields.container);
        ZIndex.clear($fields.container);
        $fields.container = null;
    }

    $state.target = null;
    $state.confirmation = null;
});
</script>
