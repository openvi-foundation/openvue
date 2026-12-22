<template>
    <Portal :appendTo="appendTo">
        <div v-if="containerVisible" :ref="maskRef" :class="cx('mask')" :style="sx('mask', true, { position, modal })" @mousedown="onMaskMouseDown" @mouseup="onMaskMouseUp" :data-p="dataP" v-bind="ptm('mask')">
            <transition name="p-dialog" @enter="onEnter" @after-enter="onAfterEnter" @before-leave="onBeforeLeave" @leave="onLeave" @after-leave="onAfterLeave" appear v-bind="ptm('transition')">
                <div v-if="visible" :ref="containerRef" v-focustrap="{ disabled: !modal }" :class="cx('root')" :style="sx('root')" role="dialog" :aria-labelledby="ariaLabelledById" :aria-modal="modal" :data-p="dataP" v-bind="ptmi('root')">
                    <slot v-if="$slots.container" name="container" :closeCallback="close" :maximizeCallback="(event) => maximize(event)" :initDragCallback="initDrag"></slot>
                    <template v-else>
                        <div v-if="showHeader" :ref="headerContainerRef" :class="cx('header')" @mousedown="initDrag" v-bind="ptm('header')">
                            <slot name="header" :class="cx('title')">
                                <span v-if="header" :id="ariaLabelledById" :class="cx('title')" v-bind="ptm('title')">{{ header }}</span>
                            </slot>
                            <div :class="cx('headerActions')" v-bind="ptm('headerActions')">
                                <slot v-if="maximizable" name="maximizebutton" :maximized="maximized" :maximizeCallback="(event) => maximize(event)">
                                    <Button
                                        :ref="maximizableRef"
                                        :autofocus="focusableMax"
                                        :class="cx('pcMaximizeButton')"
                                        @click="maximize"
                                        :tabindex="maximizable ? '0' : '-1'"
                                        :unstyled="unstyled"
                                        v-bind="maximizeButtonProps"
                                        :pt="ptm('pcMaximizeButton')"
                                        data-pc-group-section="headericon"
                                    >
                                        <template #icon="slotProps">
                                            <slot name="maximizeicon" :maximized="maximized">
                                                <component :is="maximizeIconComponent" :class="[slotProps.class, maximized ? minimizeIcon : maximizeIcon]" v-bind="ptm('pcMaximizeButton')['icon']" />
                                            </slot>
                                        </template>
                                    </Button>
                                </slot>
                                <slot v-if="closable" name="closebutton" :closeCallback="close">
                                    <Button
                                        :ref="closeButtonRef"
                                        :autofocus="focusableClose"
                                        :class="cx('pcCloseButton')"
                                        @click="close"
                                        :aria-label="closeAriaLabel"
                                        :unstyled="unstyled"
                                        v-bind="closeButtonProps"
                                        :pt="ptm('pcCloseButton')"
                                        data-pc-group-section="headericon"
                                    >
                                        <template #icon="slotProps">
                                            <slot name="closeicon">
                                                <component :is="closeIcon ? 'span' : 'TimesIcon'" :class="[closeIcon, slotProps.class]" v-bind="ptm('pcCloseButton')['icon']"></component>
                                            </slot>
                                        </template>
                                    </Button>
                                </slot>
                            </div>
                        </div>
                        <div :ref="contentRef" :class="[cx('content'), contentClass]" :style="contentStyle" :data-p="dataP" v-bind="{ ...contentProps, ...ptm('content') }">
                            <slot></slot>
                        </div>
                        <div v-if="footer || $slots.footer" :ref="footerContainerRef" :class="cx('footer')" v-bind="ptm('footer')">
                            <slot name="footer">{{ footer }}</slot>
                        </div>
                    </template>
                </div>
            </transition>
        </div>
    </Portal>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { addClass, addStyle, focus as _focus, getOuterHeight, getOuterWidth, getViewport, setAttribute } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import TimesIcon from '@openvue/icons/times';
import WindowMaximizeIcon from '@openvue/icons/windowmaximize';
import WindowMinimizeIcon from '@openvue/icons/windowminimize';
import Button from 'openvue/button';
import DialogStyle from 'openvue/dialog/style';
import FocusTrap from 'openvue/focustrap';
import Portal from 'openvue/portal';
import Ripple from 'openvue/ripple';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import { computed, onBeforeUnmount, onMounted, onUpdated, provide, reactive, toRefs } from 'vue';
import { dialogProps, dialogEmits } from './BaseDialog.js';

defineOptions({ name: 'Dialog', inheritAttrs: false, components: { Button, Portal, WindowMinimizeIcon, WindowMaximizeIcon, TimesIcon } });

const props = defineProps(dialogProps);
const $state = reactive({});
const emit = defineEmits(dialogEmits);
const { cx, ptm, ptmi, sx, isUnstyled, $id, $attrSelector, $attrs, $slots, getPrimeVue, finishSetup } = useComponent({ name: 'Dialog', props, state: $state, style: DialogStyle, provides: ['$pcDialog'] });
Object.assign($state, {
    containerVisible: props.visible,
    maximized: false,
    focusableMax: null,
    focusableClose: null,
    target: null
});
const { containerVisible, maximized, focusableMax, focusableClose, target } = toRefs($state);
const $fields = {
    documentKeydownListener: undefined,
    container: undefined,
    mask: undefined,
    content: undefined,
    headerContainer: undefined,
    footerContainer: undefined,
    maximizableButton: undefined,
    closeButton: undefined,
    styleElement: undefined,
    dragging: undefined,
    documentDragListener: undefined,
    documentDragEndListener: undefined,
    lastPageX: undefined,
    lastPageY: undefined,
    maskMouseDownTarget: undefined
};
const vRipple = toPlatformDirective(Ripple);
const vFocustrap = toPlatformDirective(FocusTrap);

const maximizeIconComponent = computed(() => {
    return $state.maximized ? (props.minimizeIcon ? 'span' : 'WindowMinimizeIcon') : props.maximizeIcon ? 'span' : 'WindowMaximizeIcon';
});
const ariaLabelledById = computed(() => {
    return props.header != null || $attrs['aria-labelledby'] !== null ? $id.value + '_header' : null;
});
const closeAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.close : undefined;
});
const dataP = computed(() => {
    return cn({
        maximized: $state.maximized,
        modal: props.modal
    });
});

function close() {
    emit('update:visible', false);
}

function onEnter() {
    emit('show');
    $state.target = document.activeElement;
    enableDocumentSettings();
    bindGlobalListeners();

    if (props.autoZIndex) {
        ZIndex.set('modal', $fields.mask, props.baseZIndex || getPrimeVue().config.zIndex.modal);
    }
}

function onAfterEnter() {
    focus();
}

function onBeforeLeave() {
    if (props.modal) {
        !isUnstyled.value && addClass($fields.mask, 'p-overlay-mask-leave-active');
    }

    if ($fields.dragging && $fields.documentDragEndListener) {
        $fields.documentDragEndListener();
    }
}

function onLeave() {
    emit('hide');
    _focus($state.target);
    $state.target = null;
    $state.focusableClose = null;
    $state.focusableMax = null;
}

function onAfterLeave() {
    if (props.autoZIndex) {
        ZIndex.clear($fields.mask);
    }

    $state.containerVisible = false;
    unbindDocumentState();
    unbindGlobalListeners();
    emit('after-hide');
}

function onMaskMouseDown(event) {
    $fields.maskMouseDownTarget = event.target;
}

function onMaskMouseUp() {
    if (props.dismissableMask && props.modal && $fields.mask === $fields.maskMouseDownTarget) {
        close();
    }
}

function focus() {
    const findFocusableElement = (container) => {
        return container && container.querySelector('[autofocus]');
    };

    let focusTarget = $slots.footer && findFocusableElement($fields.footerContainer);

    if (!focusTarget) {
        focusTarget = $slots.header && findFocusableElement($fields.headerContainer);

        if (!focusTarget) {
            focusTarget = $slots.default && findFocusableElement($fields.content);

            if (!focusTarget) {
                if (props.maximizable) {
                    $state.focusableMax = true;
                    focusTarget = $fields.maximizableButton;
                } else {
                    $state.focusableClose = true;
                    focusTarget = $fields.closeButton;
                }
            }
        }
    }

    if (focusTarget) {
        _focus(focusTarget, { focusVisible: true });
    }
}

function maximize(event) {
    if ($state.maximized) {
        $state.maximized = false;
        emit('unmaximize', event);
    } else {
        $state.maximized = true;
        emit('maximize', event);
    }

    if (!props.modal) {
        $state.maximized ? blockBodyScroll() : unblockBodyScroll();
    }
}

function enableDocumentSettings() {
    if (props.modal || (!props.modal && props.blockScroll) || (props.maximizable && $state.maximized)) {
        blockBodyScroll();
    }
}

function unbindDocumentState() {
    if (props.modal || (!props.modal && props.blockScroll) || (props.maximizable && $state.maximized)) {
        unblockBodyScroll();
    }
}

function onKeyDown(event) {
    if (event.code === 'Escape' && props.closeOnEscape && !event.isComposing) {
        close();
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

function maximizableRef(el) {
    $fields.maximizableButton = el ? el.$el : undefined;
}

function closeButtonRef(el) {
    $fields.closeButton = el ? el.$el : undefined;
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
                            .p-dialog[${$attrSelector}] {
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

function initDrag(event) {
    if (event.target.closest('div').getAttribute('data-pc-section') === 'headeractions') {
        return;
    }

    if (props.draggable) {
        $fields.dragging = true;
        $fields.lastPageX = event.pageX;
        $fields.lastPageY = event.pageY;

        $fields.container.style.margin = '0';
        document.body.setAttribute('data-p-unselectable-text', 'true');
        !isUnstyled.value && addStyle(document.body, { 'user-select': 'none' });

        emit('dragstart', event);
    }
}

function bindGlobalListeners() {
    if (props.draggable) {
        bindDocumentDragListener();
        bindDocumentDragEndListener();
    }

    if (props.closeOnEscape) {
        bindDocumentKeyDownListener();
    }
}

function unbindGlobalListeners() {
    unbindDocumentDragListener();
    unbindDocumentDragEndListener();
    unbindDocumentKeyDownListener();
}

function bindDocumentDragListener() {
    $fields.documentDragListener = (event) => {
        if ($fields.dragging) {
            let width = getOuterWidth($fields.container);
            let height = getOuterHeight($fields.container);
            let deltaX = event.pageX - $fields.lastPageX;
            let deltaY = event.pageY - $fields.lastPageY;
            let offset = $fields.container.getBoundingClientRect();
            let leftPos = offset.left + deltaX;
            let topPos = offset.top + deltaY;
            let viewport = getViewport();
            let containerComputedStyle = getComputedStyle($fields.container);
            let marginLeft = parseFloat(containerComputedStyle.marginLeft);
            let marginTop = parseFloat(containerComputedStyle.marginTop);

            $fields.container.style.position = 'fixed';

            if (props.keepInViewport) {
                if (leftPos >= props.minX && leftPos + width < viewport.width) {
                    $fields.lastPageX = event.pageX;
                    $fields.container.style.left = leftPos - marginLeft + 'px';
                }

                if (topPos >= props.minY && topPos + height < viewport.height) {
                    $fields.lastPageY = event.pageY;
                    $fields.container.style.top = topPos - marginTop + 'px';
                }
            } else {
                $fields.lastPageX = event.pageX;
                $fields.container.style.left = leftPos - marginLeft + 'px';
                $fields.lastPageY = event.pageY;
                $fields.container.style.top = topPos - marginTop + 'px';
            }
        }
    };

    window.document.addEventListener('mousemove', $fields.documentDragListener);
}

function unbindDocumentDragListener() {
    if ($fields.documentDragListener) {
        window.document.removeEventListener('mousemove', $fields.documentDragListener);
        $fields.documentDragListener = null;
    }
}

function bindDocumentDragEndListener() {
    $fields.documentDragEndListener = (event) => {
        if ($fields.dragging) {
            $fields.dragging = false;
            document.body.removeAttribute('data-p-unselectable-text');
            !isUnstyled.value && (document.body.style['user-select'] = '');

            emit('dragend', event);
        }
    };

    window.document.addEventListener('mouseup', $fields.documentDragEndListener);
}

function unbindDocumentDragEndListener() {
    if ($fields.documentDragEndListener) {
        window.document.removeEventListener('mouseup', $fields.documentDragEndListener);
        $fields.documentDragEndListener = null;
    }
}

finishSetup({
    maximizeIconComponent,
    ariaLabelledById,
    closeAriaLabel,
    dataP,
    close,
    onEnter,
    onAfterEnter,
    onBeforeLeave,
    onLeave,
    onAfterLeave,
    onMaskMouseDown,
    onMaskMouseUp,
    focus,
    maximize,
    enableDocumentSettings,
    unbindDocumentState,
    onKeyDown,
    bindDocumentKeyDownListener,
    unbindDocumentKeyDownListener,
    containerRef,
    maskRef,
    contentRef,
    headerContainerRef,
    footerContainerRef,
    maximizableRef,
    closeButtonRef,
    createStyle,
    destroyStyle,
    initDrag,
    bindGlobalListeners,
    unbindGlobalListeners,
    bindDocumentDragListener,
    unbindDocumentDragListener,
    bindDocumentDragEndListener,
    unbindDocumentDragEndListener,
    $fields
});

provide(
    'dialogRef',
    computed(() => props._instance)
);
onMounted(() => {
    if (props.breakpoints) {
        createStyle();
    }
});
onUpdated(() => {
    if (props.visible) {
        $state.containerVisible = props.visible;
    }
});
onBeforeUnmount(() => {
    unbindDocumentState();
    unbindGlobalListeners();
    destroyStyle();

    if ($fields.mask && props.autoZIndex) {
        ZIndex.clear($fields.mask);
    }

    $fields.container = null;
    $fields.mask = null;
});

defineExpose({ maximize, close });
</script>
