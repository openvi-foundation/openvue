<template>
    <div ref="container" :class="cx('root')" v-bind="ptmi('root')">
        <input v-if="!inline" ref="input" :id="inputId" type="text" :class="cx('preview')" readonly :tabindex="tabindex" :disabled="disabled" @click="onInputClick" @keydown="onInputKeydown" @blur="onInputBlur" v-bind="ptm('preview')" />
        <Portal :appendTo="appendTo" :disabled="inline">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="ptm('transition')">
                <div v-if="inline ? true : overlayVisible" :ref="pickerRef" :class="[cx('panel'), panelClass, overlayClass]" @click="onOverlayClick" v-bind="{ ...ptm('panel'), ...ptm('overlay') }">
                    <div :class="cx('content')" v-bind="ptm('content')">
                        <div :ref="colorSelectorRef" :class="cx('colorSelector')" @mousedown="onColorMousedown($event)" @touchstart="onColorDragStart($event)" @touchmove="onDrag($event)" @touchend="onDragEnd()" v-bind="ptm('colorSelector')">
                            <div :class="cx('colorBackground')" v-bind="ptm('colorBackground')">
                                <div :ref="colorHandleRef" :class="cx('colorHandle')" v-bind="ptm('colorHandle')"></div>
                            </div>
                        </div>
                        <div :ref="hueViewRef" :class="cx('hue')" @mousedown="onHueMousedown($event)" @touchstart="onHueDragStart($event)" @touchmove="onDrag($event)" @touchend="onDragEnd()" v-bind="ptm('hue')">
                            <div :ref="hueHandleRef" :class="cx('hueHandle')" v-bind="ptm('hueHandle')"></div>
                        </div>
                    </div>
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { absolutePosition, addClass, isTouchDevice, relativePosition, removeClass } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import ColorPickerStyle from 'openvue/colorpicker/style';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import { onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { colorPickerProps, colorPickerEmits } from './BaseColorPicker.js';

defineOptions({ name: 'ColorPicker', inheritAttrs: false, components: { Portal } });

const props = defineProps(colorPickerProps);
const $state = reactive({});
const emit = defineEmits(colorPickerEmits);
const $base = useComponent({ name: 'ColorPicker', props, state: $state, style: ColorPickerStyle, provides: ['$pcColorPicker'] });
const { cx, ptm, ptmi, isUnstyled, $attrSelector, getPrimeVue, register, finishSetup } = $base;
const { formField, writeValue } = useEditableHolder($base, props, emit);
Object.assign($state, {
    overlayVisible: false
});
const { overlayVisible } = toRefs($state);
const $refs = useTemplateRefs(['container', 'input']);
const $el = useRootElement();
const $fields = {
    hsbValue: undefined,
    localHue: undefined,
    outsideClickListener: undefined,
    documentMouseMoveListener: undefined,
    documentMouseUpListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    hueDragging: undefined,
    colorDragging: undefined,
    selfUpdate: undefined,
    picker: undefined,
    colorSelector: undefined,
    colorHandle: undefined,
    hueView: undefined,
    hueHandle: undefined
};

function pickColor(event) {
    let rect = $fields.colorSelector.getBoundingClientRect();
    let top = rect.top + (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0);
    let left = rect.left + document.body.scrollLeft;
    let saturation = Math.floor((100 * Math.max(0, Math.min(150, (event.pageX || event.changedTouches[0].pageX) - left))) / 150);
    let brightness = Math.floor((100 * (150 - Math.max(0, Math.min(150, (event.pageY || event.changedTouches[0].pageY) - top)))) / 150);

    $fields.hsbValue = validateHSB({
        h: $fields.localHue,
        s: saturation,
        b: brightness
    });

    $fields.selfUpdate = true;
    updateColorHandle();
    updateInput();
    updateModel(event);
}

function pickHue(event) {
    let top = $fields.hueView.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0);
    $fields.localHue = Math.floor((360 * (150 - Math.max(0, Math.min(150, (event.pageY || event.changedTouches[0].pageY) - top)))) / 150);

    $fields.hsbValue = validateHSB({
        h: $fields.localHue,
        s: $fields.hsbValue.s,
        b: $fields.hsbValue.b
    });

    $fields.selfUpdate = true;
    updateColorSelector();
    updateHue();
    updateModel(event);
    updateInput();
}

function updateModel(event) {
    let value = $state.d_value;

    switch (props.format) {
        case 'hex':
            value = HSBtoHEX($fields.hsbValue);
            break;

        case 'rgb':
            value = HSBtoRGB($fields.hsbValue);
            break;

        case 'hsb':
            value = $fields.hsbValue;
            break;

        default:
            //NoOp
            break;
    }

    writeValue(value, event);
    emit('change', { event, value });
}

function updateColorSelector() {
    if ($fields.colorSelector) {
        let hsbValue = validateHSB({
            h: $fields.hsbValue.h,
            s: 100,
            b: 100
        });

        $fields.colorSelector.style.backgroundColor = '#' + HSBtoHEX(hsbValue);
    }
}

function updateColorHandle() {
    if ($fields.colorHandle) {
        $fields.colorHandle.style.left = Math.floor((150 * $fields.hsbValue.s) / 100) + 'px';
        $fields.colorHandle.style.top = Math.floor((150 * (100 - $fields.hsbValue.b)) / 100) + 'px';
    }
}

function updateHue() {
    if ($fields.hueHandle) {
        $fields.hueHandle.style.top = Math.floor(150 - (150 * $fields.hsbValue.h) / 360) + 'px';
    }
}

function updateInput() {
    if ($refs.input) {
        $refs.input.style.backgroundColor = '#' + HSBtoHEX($fields.hsbValue);
    }
}

function updateUI() {
    updateHue();
    updateColorHandle();
    updateInput();
    updateColorSelector();
}

function validateHSB(hsb) {
    return {
        h: Math.min(360, Math.max(0, hsb.h)),
        s: Math.min(100, Math.max(0, hsb.s)),
        b: Math.min(100, Math.max(0, hsb.b))
    };
}

function validateRGB(rgb) {
    return {
        r: Math.min(255, Math.max(0, rgb.r)),
        g: Math.min(255, Math.max(0, rgb.g)),
        b: Math.min(255, Math.max(0, rgb.b))
    };
}

function validateHEX(hex) {
    var len = 6 - hex.length;

    if (len > 0) {
        var o = [];

        for (var i = 0; i < len; i++) {
            o.push('0');
        }

        o.push(hex);
        hex = o.join('');
    }

    return hex;
}

function HEXtoRGB(hex) {
    let value = hex.replace('#', '');

    // Expand the shorthand form, e.g. f80 -> ff8800
    if (value.length === 3) value = value.replace(/./g, '$&$&');

    const hexValue = parseInt(value, 16);

    return { r: hexValue >> 16, g: (hexValue & 0x00ff00) >> 8, b: hexValue & 0x0000ff };
}

function HEXtoHSB(hex) {
    return RGBtoHSB(HEXtoRGB(hex));
}

function RGBtoHSB(rgb) {
    var hsb = {
        h: 0,
        s: 0,
        b: 0
    };
    var min = Math.min(rgb.r, rgb.g, rgb.b);
    var max = Math.max(rgb.r, rgb.g, rgb.b);
    var delta = max - min;

    hsb.b = max;
    hsb.s = max !== 0 ? (255 * delta) / max : 0;

    if (hsb.s !== 0) {
        if (rgb.r === max) {
            hsb.h = (rgb.g - rgb.b) / delta;
        } else if (rgb.g === max) {
            hsb.h = 2 + (rgb.b - rgb.r) / delta;
        } else {
            hsb.h = 4 + (rgb.r - rgb.g) / delta;
        }
    } else {
        hsb.h = -1;
    }

    hsb.h *= 60;

    if (hsb.h < 0) {
        hsb.h += 360;
    }

    hsb.s *= 100 / 255;
    hsb.b *= 100 / 255;

    return hsb;
}

function HSBtoRGB(hsb) {
    var rgb = {
        r: null,
        g: null,
        b: null
    };
    var h = Math.round(hsb.h);
    var s = Math.round((hsb.s * 255) / 100);
    var v = Math.round((hsb.b * 255) / 100);

    if (s === 0) {
        rgb = {
            r: v,
            g: v,
            b: v
        };
    } else {
        var t1 = v;
        var t2 = ((255 - s) * v) / 255;
        var t3 = ((t1 - t2) * (h % 60)) / 60;

        if (h === 360) h = 0;

        if (h < 60) {
            rgb.r = t1;
            rgb.b = t2;
            rgb.g = t2 + t3;
        } else if (h < 120) {
            rgb.g = t1;
            rgb.b = t2;
            rgb.r = t1 - t3;
        } else if (h < 180) {
            rgb.g = t1;
            rgb.r = t2;
            rgb.b = t2 + t3;
        } else if (h < 240) {
            rgb.b = t1;
            rgb.r = t2;
            rgb.g = t1 - t3;
        } else if (h < 300) {
            rgb.b = t1;
            rgb.g = t2;
            rgb.r = t2 + t3;
        } else if (h < 360) {
            rgb.r = t1;
            rgb.g = t2;
            rgb.b = t1 - t3;
        } else {
            rgb.r = 0;
            rgb.g = 0;
            rgb.b = 0;
        }
    }

    return { r: Math.round(rgb.r), g: Math.round(rgb.g), b: Math.round(rgb.b) };
}

function RGBtoHEX(rgb) {
    var hex = [rgb.r.toString(16), rgb.g.toString(16), rgb.b.toString(16)];

    for (var key in hex) {
        if (hex[key].length === 1) {
            hex[key] = '0' + hex[key];
        }
    }

    return hex.join('');
}

function HSBtoHEX(hsb) {
    return RGBtoHEX(HSBtoRGB(hsb));
}

function toHSB(value) {
    let hsb;

    if (value) {
        switch (props.format) {
            case 'hex':
                hsb = HEXtoHSB(value);
                break;

            case 'rgb':
                hsb = RGBtoHSB(value);
                break;

            case 'hsb':
                hsb = value;
                break;

            default:
                break;
        }
    } else {
        hsb = HEXtoHSB(props.defaultColor);
    }

    if (hsb.s === 0 || hsb.b === 0) {
        hsb.h = $fields.localHue;
    } else {
        $fields.localHue = hsb.h;
    }

    return hsb;
}

function onOverlayEnter(el) {
    updateUI();
    alignOverlay();
    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();

    if (props.autoZIndex) {
        ZIndex.set('overlay', el, props.baseZIndex || getPrimeVue().config.zIndex.overlay);
    }

    // Issue: #7508
    $attrSelector && el.setAttribute($attrSelector, '');

    OverlayRegistry.register(el, $el.value);
    emit('show');
}

function onOverlayLeave(el) {
    OverlayRegistry.unregister(el);
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();
    clearRefs();
    emit('hide');
}

function onOverlayAfterLeave(el) {
    if (props.autoZIndex) {
        ZIndex.clear(el);
    }
}

function alignOverlay() {
    if (props.appendTo === 'self') relativePosition($fields.picker, $refs.input);
    else absolutePosition($fields.picker, $refs.input);
}

function onInputClick() {
    if (props.disabled) {
        return;
    }

    $state.overlayVisible = !$state.overlayVisible;
}

function onInputKeydown(event) {
    switch (event.code) {
        case 'Space':
            $state.overlayVisible = !$state.overlayVisible;
            event.preventDefault();
            break;

        case 'Escape':
        case 'Tab':
            $state.overlayVisible = false;
            break;

        default:
            //NoOp
            break;
    }
}

function onInputBlur(event) {
    formField.value.onBlur?.();
}

function onColorMousedown(event) {
    if (props.disabled) {
        return;
    }

    bindDragListeners();
    onColorDragStart(event);
}

function onColorDragStart(event) {
    if (props.disabled) {
        return;
    }

    $fields.colorDragging = true;
    pickColor(event);
    $el.value.setAttribute('p-colorpicker-dragging', 'true');
    !isUnstyled.value && addClass($el.value, 'p-colorpicker-dragging');
    event.preventDefault();
}

function onDrag(event) {
    if ($fields.colorDragging) {
        pickColor(event);
        event.preventDefault();
    }

    if ($fields.hueDragging) {
        pickHue(event);
        event.preventDefault();
    }
}

function onDragEnd() {
    $fields.colorDragging = false;
    $fields.hueDragging = false;
    $el.value.setAttribute('p-colorpicker-dragging', 'false');
    !isUnstyled.value && removeClass($el.value, 'p-colorpicker-dragging');
    unbindDragListeners();
}

function onHueMousedown(event) {
    if (props.disabled) {
        return;
    }

    bindDragListeners();
    onHueDragStart(event);
}

function onHueDragStart(event) {
    if (props.disabled) {
        return;
    }

    $fields.hueDragging = true;
    pickHue(event);
    !isUnstyled.value && addClass($el.value, 'p-colorpicker-dragging');
    event.preventDefault();
}

function isInputClicked(event) {
    return $refs.input && $refs.input.isSameNode(event.target);
}

function bindDragListeners() {
    bindDocumentMouseMoveListener();
    bindDocumentMouseUpListener();
}

function unbindDragListeners() {
    unbindDocumentMouseMoveListener();
    unbindDocumentMouseUpListener();
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.overlayVisible && $fields.picker && !$fields.picker.contains(event.target) && !isInputClicked(event)) {
                $state.overlayVisible = false;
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

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($refs.container, () => {
            if ($state.overlayVisible) {
                $state.overlayVisible = false;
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
            if ($state.overlayVisible && !isTouchDevice()) {
                $state.overlayVisible = false;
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

function bindDocumentMouseMoveListener() {
    if (!$fields.documentMouseMoveListener) {
        $fields.documentMouseMoveListener = onDrag;
        document.addEventListener('mousemove', $fields.documentMouseMoveListener);
    }
}

function unbindDocumentMouseMoveListener() {
    if ($fields.documentMouseMoveListener) {
        document.removeEventListener('mousemove', $fields.documentMouseMoveListener);
        $fields.documentMouseMoveListener = null;
    }
}

function bindDocumentMouseUpListener() {
    if (!$fields.documentMouseUpListener) {
        $fields.documentMouseUpListener = onDragEnd;
        document.addEventListener('mouseup', $fields.documentMouseUpListener);
    }
}

function unbindDocumentMouseUpListener() {
    if ($fields.documentMouseUpListener) {
        document.removeEventListener('mouseup', $fields.documentMouseUpListener);
        $fields.documentMouseUpListener = null;
    }
}

function pickerRef(el) {
    $fields.picker = el;
}

function colorSelectorRef(el) {
    $fields.colorSelector = el;
}

function colorHandleRef(el) {
    $fields.colorHandle = el;
}

function hueViewRef(el) {
    $fields.hueView = el;
}

function hueHandleRef(el) {
    $fields.hueHandle = el;
}

function clearRefs() {
    $fields.picker = null;
    $fields.colorSelector = null;
    $fields.colorHandle = null;
    $fields.hueView = null;
    $fields.hueHandle = null;
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $el.value
    });
}

register({
    pickColor,
    pickHue,
    updateModel,
    updateColorSelector,
    updateColorHandle,
    updateHue,
    updateInput,
    updateUI,
    validateHSB,
    validateRGB,
    validateHEX,
    HEXtoRGB,
    HEXtoHSB,
    RGBtoHSB,
    HSBtoRGB,
    RGBtoHEX,
    HSBtoHEX,
    toHSB,
    onOverlayEnter,
    onOverlayLeave,
    onOverlayAfterLeave,
    alignOverlay,
    onInputClick,
    onInputKeydown,
    onInputBlur,
    onColorMousedown,
    onColorDragStart,
    onDrag,
    onDragEnd,
    onHueMousedown,
    onHueDragStart,
    isInputClicked,
    bindDragListeners,
    unbindDragListeners,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    bindDocumentMouseMoveListener,
    unbindDocumentMouseMoveListener,
    bindDocumentMouseUpListener,
    unbindDocumentMouseUpListener,
    pickerRef,
    colorSelectorRef,
    colorHandleRef,
    hueViewRef,
    hueHandleRef,
    clearRefs,
    onOverlayClick,
    $fields
});

watch(
    () => props.modelValue,
    (newValue) => {
        $fields.hsbValue = toHSB(newValue);
        if ($fields.selfUpdate) $fields.selfUpdate = false;
        else updateUI();
    },
    { immediate: true }
);

finishSetup();

onMounted(() => {
    updateUI();
});
onBeforeUnmount(() => {
    unbindOutsideClickListener();
    unbindDragListeners();
    unbindResizeListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    if ($fields.picker && props.autoZIndex) {
        ZIndex.clear($fields.picker);
    }

    OverlayRegistry.unregister($fields.picker);
    clearRefs();
});
</script>
