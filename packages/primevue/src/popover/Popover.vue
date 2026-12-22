<template>
    <Portal :appendTo="appendTo">
        <transition name="p-anchored-overlay" @enter="onEnter" @leave="onLeave" @after-leave="onAfterLeave" v-bind="ptm('transition')">
            <div v-if="visible" :ref="containerRef" v-focustrap role="dialog" :aria-modal="visible" @click="onOverlayClick" :class="cx('root')" v-bind="ptmi('root')">
                <slot v-if="$slots.container" name="container" :closeCallback="hide" :keydownCallback="(event) => onButtonKeydown(event)"></slot>
                <template v-else>
                    <div :class="cx('content')" @click="onContentClick" @mousedown="onContentClick" @keydown="onContentKeydown" v-bind="ptm('content')">
                        <slot></slot>
                    </div>
                </template>
            </div>
        </transition>
    </Portal>
</template>

<script setup>
import { $dt } from '@openuxkit/styled';
import { absolutePosition, addClass, addStyle, focus as _focus, getOffset, isClient, isTouchDevice, setAttribute } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import FocusTrap from 'openvue/focustrap';
import OverlayEventBus from 'openvue/overlayeventbus';
import PopoverStyle from 'openvue/popover/style';
import Portal from 'openvue/portal';
import { onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { popoverProps, popoverEmits } from './BasePopover.js';

defineOptions({ name: 'Popover', inheritAttrs: false, components: { Portal } });

const props = defineProps(popoverProps);
const $state = reactive({});
const emit = defineEmits(popoverEmits);
const { cx, ptm, ptmi, isUnstyled, $attrSelector, getPrimeVue, register, finishSetup } = useComponent({ name: 'Popover', props, state: $state, style: PopoverStyle, provides: ['$pcPopover'] });
Object.assign($state, {
    visible: false
});
const { visible } = toRefs($state);
const $el = useRootElement();
const $fields = {
    selfClick: undefined,
    target: undefined,
    eventTarget: undefined,
    outsideClickListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    container: undefined,
    styleElement: undefined,
    overlayEventListener: undefined,
    documentKeydownListener: undefined,
    contentResizeObserver: undefined
};
const vFocustrap = toPlatformDirective(FocusTrap);

function toggle(event, target) {
    if ($state.visible) hide();
    else show(event, target);
}

function show(event, target) {
    $state.visible = true;
    $fields.eventTarget = event.currentTarget;
    $fields.target = target || event.currentTarget;
}

function hide() {
    $state.visible = false;
}

function onContentClick() {
    $fields.selfClick = true;
}

function onEnter(el) {
    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();

    if (props.dismissable) {
        bindOutsideClickListener();
    }

    bindScrollListener();
    bindResizeListener();

    if (props.autoZIndex) {
        ZIndex.set('overlay', el, props.baseZIndex || getPrimeVue().config.zIndex.overlay);
    }

    $fields.overlayEventListener = (e) => {
        if ($fields.container.contains(e.target)) {
            $fields.selfClick = true;
        }
    };

    bindContentResizeListener();
    focus();
    OverlayEventBus.on('overlay-click', $fields.overlayEventListener);
    OverlayRegistry.register(el, $fields.target || $el.value);
    emit('show');

    if (props.closeOnEscape) {
        bindDocumentKeyDownListener();
    }
}

function onLeave(el) {
    OverlayRegistry.unregister(el);
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();
    unbindDocumentKeyDownListener();
    unbindContentResizeListener();
    OverlayEventBus.off('overlay-click', $fields.overlayEventListener);
    $fields.overlayEventListener = null;
    emit('hide');
}

function onAfterLeave(el) {
    if (props.autoZIndex) {
        ZIndex.clear(el);
    }
}

function alignOverlay() {
    absolutePosition($fields.container, $fields.target, false);

    const containerOffset = getOffset($fields.container);
    const targetOffset = getOffset($fields.target);
    let arrowLeft = 0;

    if (containerOffset.left < targetOffset.left) {
        arrowLeft = targetOffset.left - containerOffset.left;
    }

    $fields.container.style.setProperty($dt('popover.arrow.left').name, `${arrowLeft}px`);

    if (containerOffset.top < targetOffset.top) {
        $fields.container.setAttribute('data-p-popover-flipped', 'true');
        !isUnstyled.value && addClass($fields.container, 'p-popover-flipped');
    }
}

function onContentKeydown(event) {
    if (event.code === 'Escape' && props.closeOnEscape) {
        hide();
        _focus($fields.target);
    }
}

function onButtonKeydown(event) {
    switch (event.code) {
        case 'ArrowDown':
        case 'ArrowUp':
        case 'ArrowLeft':
        case 'ArrowRight':
            event.preventDefault();

        default:
            break;
    }
}

function focus() {
    let focusTarget = $fields.container.querySelector('[autofocus]');

    if (focusTarget) {
        focusTarget.focus();
    }
}

function onKeyDown(event) {
    if (event.code === 'Escape' && props.closeOnEscape) {
        $state.visible = false;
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

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener && isClient()) {
        $fields.outsideClickListener = (event) => {
            if ($state.visible && !$fields.selfClick && !isTargetClicked(event)) {
                $state.visible = false;
            }

            $fields.selfClick = false;
        };

        document.addEventListener('click', $fields.outsideClickListener);
    }
}

function unbindOutsideClickListener() {
    if ($fields.outsideClickListener) {
        document.removeEventListener('click', $fields.outsideClickListener);
        $fields.outsideClickListener = null;
        $fields.selfClick = false;
    }
}

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($fields.target, () => {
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

function bindContentResizeListener() {
    if (!$fields.contentResizeObserver) {
        $fields.contentResizeObserver = new ResizeObserver(() => {
            if ($state.visible) {
                alignOverlay();
            }
        });

        $fields.contentResizeObserver.observe($fields.container);
    }
}

function unbindContentResizeListener() {
    if ($fields.contentResizeObserver) {
        $fields.contentResizeObserver.disconnect();
        $fields.contentResizeObserver = null;
    }
}

function isTargetClicked(event) {
    return $fields.eventTarget && ($fields.eventTarget === event.target || $fields.eventTarget.contains(event.target));
}

function containerRef(el) {
    $fields.container = el;
}

function createStyle() {
    if (!$fields.styleElement && !isUnstyled.value) {
        $fields.styleElement = document.createElement('style');
        $fields.styleElement.type = 'text/css';
        setAttribute($fields.styleElement, 'nonce', getPrimeVue()?.config?.csp?.nonce);
        document.head.appendChild($fields.styleElement);

        let innerHTML = '';

        for (let breakpoint in props.breakpoints) {
            innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-popover[${$attrSelector}] {
                                width: ${props.breakpoints[breakpoint]} !important;
                            }
                        }
                    `;
        }

        $fields.styleElement.innerHTML = innerHTML;
    }
}

function destroyStyle() {
    if ($fields.styleElement) {
        document.head.removeChild($fields.styleElement);
        $fields.styleElement = null;
    }
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $fields.target
    });
}

register({
    toggle,
    show,
    hide,
    onContentClick,
    onEnter,
    onLeave,
    onAfterLeave,
    alignOverlay,
    onContentKeydown,
    onButtonKeydown,
    focus,
    onKeyDown,
    bindDocumentKeyDownListener,
    unbindDocumentKeyDownListener,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    bindContentResizeListener,
    unbindContentResizeListener,
    isTargetClicked,
    containerRef,
    createStyle,
    destroyStyle,
    onOverlayClick,
    $fields
});

watch(
    () => props.dismissable,
    (newValue) => {
        if (newValue) {
            bindOutsideClickListener();
        } else {
            unbindOutsideClickListener();
        }
    },
    { immediate: true }
);

finishSetup();

onMounted(() => {
    if (props.breakpoints) {
        createStyle();
    }
});
onBeforeUnmount(() => {
    if (props.dismissable) {
        unbindOutsideClickListener();
    }

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    destroyStyle();
    unbindResizeListener();
    unbindContentResizeListener();
    $fields.target = null;

    if ($fields.container && props.autoZIndex) {
        ZIndex.clear($fields.container);
    }

    if ($fields.overlayEventListener) {
        OverlayEventBus.off('overlay-click', $fields.overlayEventListener);
        $fields.overlayEventListener = null;
    }

    OverlayRegistry.unregister($fields.container);
    $fields.container = null;
});
defineExpose({ alignOverlay, toggle, show, hide });
</script>
