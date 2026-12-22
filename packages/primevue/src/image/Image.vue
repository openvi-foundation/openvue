<template>
    <span :class="containerClass" :style="style" v-bind="ptmi('root')">
        <slot name="image" :errorCallback="onError">
            <img :style="imageStyle" :class="imageClass" @error="onError" v-bind="{ ...$attrs, ...ptm('image') }" />
        </slot>
        <button v-if="preview" ref="previewButton" :aria-label="zoomImageAriaLabel" type="button" :class="cx('previewMask')" @click="onImageClick" v-bind="{ ...previewButtonProps, ...ptm('previewMask') }">
            <!-- TODO: indicator* deprecated since v4.0-->
            <slot :name="$slots.previewicon ? 'previewicon' : 'indicatoricon'">
                <component :is="previewIcon || indicatorIcon ? 'i' : 'EyeIcon'" :class="[cx('previewIcon'), previewIcon]" v-bind="ptm('previewIcon')" />
            </slot>
        </button>
        <Portal>
            <div v-if="maskVisible" :ref="maskRef" v-focustrap role="dialog" :class="cx('mask')" :aria-modal="maskVisible" @click="onMaskClick" @keydown="onMaskKeydown" v-bind="ptm('mask')">
                <div :class="cx('toolbar')" v-bind="ptm('toolbar')">
                    <button :class="cx('rotateRightButton')" @click="rotateRight" type="button" :aria-label="rightAriaLabel" v-bind="ptm('rotateRightButton')" data-pc-group-section="action">
                        <slot name="refresh">
                            <RefreshIcon v-bind="ptm('rotateRightIcon')" />
                        </slot>
                    </button>

                    <button :class="cx('rotateLeftButton')" @click="rotateLeft" type="button" :aria-label="leftAriaLabel" v-bind="ptm('rotateLeftButton')" data-pc-group-section="action">
                        <slot name="undo">
                            <UndoIcon v-bind="ptm('rotateLeftIcon')" />
                        </slot>
                    </button>

                    <button :class="cx('zoomOutButton')" @click="zoomOut" type="button" :disabled="isZoomOutDisabled" :aria-label="zoomOutAriaLabel" v-bind="ptm('zoomOutButton')" data-pc-group-section="action">
                        <slot name="zoomout">
                            <SearchMinusIcon v-bind="ptm('zoomOutIcon')" />
                        </slot>
                    </button>

                    <button :class="cx('zoomInButton')" @click="zoomIn" type="button" :disabled="isZoomInDisabled" :aria-label="zoomInAriaLabel" v-bind="ptm('zoomInButton')" data-pc-group-section="action">
                        <slot name="zoomin">
                            <SearchPlusIcon v-bind="ptm('zoomInIcon')" />
                        </slot>
                    </button>

                    <button :class="cx('closeButton')" type="button" @click="hidePreview" :aria-label="closeAriaLabel" autofocus v-bind="ptm('closeButton')" data-pc-group-section="action">
                        <slot name="close">
                            <TimesIcon v-bind="ptm('closeIcon')" />
                        </slot>
                    </button>
                </div>
                <transition name="p-image-original" @before-enter="onBeforeEnter" @enter="onEnter" @leave="onLeave" @before-leave="onBeforeLeave" @after-leave="onAfterLeave" v-bind="ptm('transition')">
                    <div v-if="previewVisible" v-bind="ptm('originalContainer')">
                        <!-- TODO: preview deprecated since v4.0-->
                        <slot :name="$slots.original ? 'original' : 'preview'" :class="cx('original')" :style="imagePreviewStyle" :previewCallback="onPreviewImageClick">
                            <img :src="$attrs.src" :class="cx('original')" :style="imagePreviewStyle" @click="onPreviewImageClick" v-bind="ptm('original')" />
                        </slot>
                    </div>
                </transition>
            </div>
        </Portal>
    </span>
</template>

<script setup>
import { addClass, focus as _focus, isAttributeEquals } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import EyeIcon from '@openvue/icons/eye';
import RefreshIcon from '@openvue/icons/refresh';
import SearchMinusIcon from '@openvue/icons/searchminus';
import SearchPlusIcon from '@openvue/icons/searchplus';
import TimesIcon from '@openvue/icons/times';
import UndoIcon from '@openvue/icons/undo';
import FocusTrap from 'openvue/focustrap';
import ImageStyle from 'openvue/image/style';
import Portal from 'openvue/portal';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import { computed, onBeforeUnmount, reactive, toRefs } from 'vue';
import { imageProps, imageEmits } from './BaseImage.js';

defineOptions({ name: 'Image', inheritAttrs: false, components: { Portal, EyeIcon, RefreshIcon, UndoIcon, SearchMinusIcon, SearchPlusIcon, TimesIcon } });

const props = defineProps(imageProps);
const $state = reactive({});
const emit = defineEmits(imageEmits);
const { cx, ptm, ptmi, isUnstyled, getPrimeVue, finishSetup } = useComponent({ name: 'Image', props, state: $state, style: ImageStyle, provides: ['$pcImage'] });
Object.assign($state, {
    maskVisible: false,
    previewVisible: false,
    rotate: 0,
    scale: 1
});
const { maskVisible, previewVisible, rotate, scale } = toRefs($state);
const $refs = useTemplateRefs(['previewButton']);
const $fields = {
    mask: undefined,
    previewClick: undefined
};
const vFocustrap = toPlatformDirective(FocusTrap);

const containerClass = computed(() => {
    return [cx('root'), props.class];
});
const rotateClass = computed(() => {
    return 'p-image-preview-rotate-' + $state.rotate;
});
const imagePreviewStyle = computed(() => {
    return { transform: 'rotate(' + $state.rotate + 'deg) scale(' + $state.scale + ')' };
});
const isZoomInDisabled = computed(() => {
    return props.zoomInDisabled || $state.scale >= 1.5;
});
const isZoomOutDisabled = computed(() => {
    return props.zoomOutDisabled || $state.scale <= 0.5;
});
const rightAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.rotateRight : undefined;
});
const leftAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.rotateLeft : undefined;
});
const zoomInAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.zoomIn : undefined;
});
const zoomOutAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.zoomOut : undefined;
});
const zoomImageAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.zoomImage : undefined;
});
const closeAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.close : undefined;
});

function maskRef(el) {
    $fields.mask = el;
}

function toolbarRef(el) {
    $fields.toolbar = el;
}

function onImageClick() {
    if (props.preview) {
        blockBodyScroll();
        $state.maskVisible = true;
        setTimeout(() => {
            $state.previewVisible = true;
        }, 25);
    }
}

function onPreviewImageClick() {
    $fields.previewClick = true;
}

function onMaskClick(event) {
    const isBarActionsClicked = isAttributeEquals(event.target, 'data-pc-section-group', 'action') || event.target.closest('[data-pc-section-group="action"]');

    if (!$fields.previewClick && !isBarActionsClicked) {
        $state.previewVisible = false;
        $state.rotate = 0;
        $state.scale = 1;
    }

    $fields.previewClick = false;
}

function onMaskKeydown(event) {
    switch (event.code) {
        case 'Escape':
            hidePreview();
            setTimeout(() => {
                _focus($refs.previewButton);
            }, 200);
            event.preventDefault();

            break;

        default:
            break;
    }
}

function onError() {
    emit('error');
}

function rotateRight() {
    $state.rotate += 90;
    $fields.previewClick = true;
}

function rotateLeft() {
    $state.rotate -= 90;
    $fields.previewClick = true;
}

function zoomIn() {
    $state.scale = $state.scale + 0.1;
    $fields.previewClick = true;
}

function zoomOut() {
    $state.scale = $state.scale - 0.1;
    $fields.previewClick = true;
}

function onBeforeEnter() {
    ZIndex.set('modal', $fields.mask, getPrimeVue().config.zIndex.modal);
}

function onEnter() {
    focus();
    emit('show');
}

function onBeforeLeave() {
    !isUnstyled.value && addClass($fields.mask, 'p-overlay-mask-leave-active');
}

function onLeave() {
    unblockBodyScroll();
    emit('hide');
}

function onAfterLeave() {
    ZIndex.clear($fields.mask);
    $state.maskVisible = false;
}

function focus() {
    let focusTarget = $fields.mask.querySelector('[autofocus]');

    if (focusTarget) {
        focusTarget.focus();
    }
}

function hidePreview() {
    $state.previewVisible = false;
    $state.rotate = 0;
    $state.scale = 1;
    unblockBodyScroll();
}

finishSetup({
    containerClass,
    rotateClass,
    imagePreviewStyle,
    isZoomInDisabled,
    isZoomOutDisabled,
    rightAriaLabel,
    leftAriaLabel,
    zoomInAriaLabel,
    zoomOutAriaLabel,
    zoomImageAriaLabel,
    closeAriaLabel,
    maskRef,
    toolbarRef,
    onImageClick,
    onPreviewImageClick,
    onMaskClick,
    onMaskKeydown,
    onError,
    rotateRight,
    rotateLeft,
    zoomIn,
    zoomOut,
    onBeforeEnter,
    onEnter,
    onBeforeLeave,
    onLeave,
    onAfterLeave,
    focus,
    hidePreview,
    $fields
});

onBeforeUnmount(() => {
    if ($fields.mask) {
        ZIndex.clear($fields.mask);
    }

    if ($state.maskVisible) {
        unblockBodyScroll();
    }
});
</script>
