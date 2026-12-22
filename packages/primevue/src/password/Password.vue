<template>
    <div :class="cx('root')" :style="sx('root')" :data-p="containerDataP" v-bind="ptmi('root')">
        <InputText
            ref="input"
            :id="inputId"
            :type="inputType"
            :class="[cx('pcInputText'), inputClass]"
            :style="inputStyle"
            :defaultValue="d_value"
            :name="$formName"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-controls="overlayVisible ? (overlayProps && overlayProps.id) || overlayId || (panelProps && panelProps.id) || panelId || overlayUniqueId : undefined"
            :aria-haspopup="feedback"
            :placeholder="placeholder"
            :required="required"
            :fluid="fluid"
            :disabled="disabled"
            :variant="variant"
            :invalid="invalid"
            :size="size"
            :autofocus="autofocus"
            @input="onInput"
            @focus="onFocus"
            @blur="onBlur"
            @keyup="onKeyUp"
            @invalid="onInvalid"
            v-bind="inputProps"
            :data-p-has-e-icon="toggleMask"
            :pt="ptm('pcInputText')"
            :unstyled="unstyled"
        />
        <!-- TODO: hideicon and showicon slots are deprecated since v4.0-->
        <slot v-if="toggleMask && unmasked" :name="$slots.maskicon ? 'maskicon' : 'hideicon'" :toggleCallback="onMaskToggle" :class="[cx('maskIcon'), maskIcon]" v-bind="ptm('maskIcon')">
            <button ref="maskButton" type="button" :class="cx('maskIcon')" :style="sx('maskIcon')" :aria-label="hidePasswordText" @click="onMaskToggle" v-bind="ptm('maskIcon')">
                <component :is="maskIcon ? 'i' : 'EyeSlashIcon'" :class="maskIcon" aria-hidden="true" />
            </button>
        </slot>
        <slot v-if="toggleMask && !unmasked" :name="$slots.unmaskicon ? 'unmaskicon' : 'showicon'" :toggleCallback="onMaskToggle" :class="[cx('unmaskIcon')]" v-bind="ptm('unmaskIcon')">
            <button ref="unmaskButton" type="button" :class="cx('unmaskIcon')" :style="sx('unmaskIcon')" :aria-label="showPasswordText" @click="onMaskToggle" v-bind="ptm('unmaskIcon')">
                <component :is="unmaskIcon ? 'i' : 'EyeIcon'" :class="unmaskIcon" aria-hidden="true" />
            </button>
        </slot>
        <slot v-if="isClearIconVisible" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick" v-bind="ptm('clearIcon')">
            <button ref="clearButton" type="button" :class="cx('clearIcon')" :style="sx('clearIcon')" :aria-label="clearText" @click="onClearClick" v-bind="ptm('clearIcon')">
                <TimesIcon aria-hidden="true" />
            </button>
        </slot>
        <span class="p-hidden-accessible" aria-live="polite" v-bind="ptm('hiddenAccesible')" :data-p-hidden-accessible="true">
            {{ infoText }}
        </span>
        <Portal :appendTo="appendTo">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="ptm('transition')">
                <div
                    v-if="overlayVisible"
                    :ref="overlayRef"
                    :id="overlayId || panelId || overlayUniqueId"
                    :class="[cx('overlay'), panelClass, overlayClass]"
                    :style="[overlayStyle, panelStyle]"
                    @click="onOverlayClick"
                    :data-p="overlayDataP"
                    aria-live="polite"
                    v-bind="{ ...panelProps, ...overlayProps, ...ptm('overlay') }"
                >
                    <slot name="header"></slot>
                    <slot name="content">
                        <div :class="cx('content')" v-bind="ptm('content')">
                            <div :class="cx('meter')" v-bind="ptm('meter')">
                                <div :class="cx('meterLabel')" :style="{ width: meter ? meter.width : '' }" :data-p="meterDataP" v-bind="ptm('meterLabel')"></div>
                            </div>
                            <div :class="cx('meterText')" v-bind="ptm('meterText')">{{ infoText }}</div>
                        </div>
                    </slot>
                    <slot name="footer"></slot>
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { absolutePosition, addStyle, getOuterWidth, isTouchDevice, relativePosition } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import EyeIcon from '@openvue/icons/eye';
import EyeSlashIcon from '@openvue/icons/eyeslash';
import TimesIcon from '@openvue/icons/times';
import InputText from 'openvue/inputtext';
import OverlayEventBus from 'openvue/overlayeventbus';
import PasswordStyle from 'openvue/password/style';
import Portal from 'openvue/portal';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, toRef, toRefs } from 'vue';
import { passwordProps, passwordEmits } from './BasePassword.js';

defineOptions({ name: 'Password', inheritAttrs: false, components: { InputText, Portal, EyeSlashIcon, EyeIcon, TimesIcon } });

const props = defineProps(passwordProps);
const $state = reactive({});
const emit = defineEmits(passwordEmits);
const $base = useComponent({ name: 'Password', props, state: $state, style: PasswordStyle, provides: ['$pcPassword'] });
const { cx, ptm, ptmi, sx, $id, $attrSelector, getPrimeVue, finishSetup } = $base;
const { $formName, $filled, writeValue, $fluid } = useInput($base, props, emit, null);
Object.assign($state, {
    overlayVisible: false,
    meter: null,
    infoText: null,
    focused: false,
    unmasked: false
});
const { overlayVisible, meter, infoText, focused, unmasked } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['input', 'maskButton', 'unmaskButton', 'clearButton']);
const $el = useRootElement();
const $fields = {
    mediumCheckRegExp: undefined,
    strongCheckRegExp: undefined,
    resizeListener: undefined,
    scrollHandler: undefined,
    overlay: undefined
};

const inputType = computed(() => {
    return $state.unmasked ? 'text' : 'password';
});
const weakText = computed(() => {
    return props.weakLabel || getPrimeVue().config.locale.weak;
});
const mediumText = computed(() => {
    return props.mediumLabel || getPrimeVue().config.locale.medium;
});
const strongText = computed(() => {
    return props.strongLabel || getPrimeVue().config.locale.strong;
});
const promptText = computed(() => {
    return props.promptLabel || getPrimeVue().config.locale.passwordPrompt;
});
const hidePasswordText = computed(() => {
    return props.hidePasswordLabel || getPrimeVue().config.locale.aria.hidePassword;
});
const showPasswordText = computed(() => {
    return props.showPasswordLabel || getPrimeVue().config.locale.aria.showPassword;
});
const clearText = computed(() => {
    return getPrimeVue().config.locale.clear;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $filled.value && !props.disabled;
});
const overlayUniqueId = computed(() => {
    return $id.value + '_overlay';
});
const containerDataP = computed(() => {
    return cn({
        fluid: $fluid.value
    });
});
const meterDataP = computed(() => {
    return cn({
        [$state.meter?.strength]: $state.meter?.strength
    });
});
const overlayDataP = computed(() => {
    return cn({
        ['portal-' + props.appendTo]: 'portal-' + props.appendTo
    });
});

function onOverlayEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);

    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();
    bindScrollListener();
    bindResizeListener();

    // Issue: #7508
    $attrSelector && el.setAttribute($attrSelector, '');

    OverlayRegistry.register(el, $el.value);
}

function onOverlayLeave(el) {
    OverlayRegistry.unregister(el);
    unbindScrollListener();
    unbindResizeListener();
    $fields.overlay = null;
}

function onOverlayAfterLeave(el) {
    ZIndex.clear(el);
}

function alignOverlay() {
    if (props.appendTo === 'self') {
        relativePosition($fields.overlay, $refs.input.$el);
    } else {
        $fields.overlay.style.minWidth = getOuterWidth($refs.input.$el) + 'px';
        absolutePosition($fields.overlay, $refs.input.$el);
    }
}

function testStrength(str) {
    let level = 0;

    if ($fields.strongCheckRegExp.test(str)) level = 3;
    else if ($fields.mediumCheckRegExp.test(str)) level = 2;
    else if (str.length) level = 1;

    return level;
}

function onInput(event) {
    writeValue(event.target.value, event);
    emit('change', event);
}

function onFocus(event) {
    $state.focused = true;

    if (props.feedback) {
        setPasswordMeter($state.d_value);
        $state.overlayVisible = true;
    }

    emit('focus', event);
}

function onBlur(event) {
    $state.focused = false;

    if (props.feedback) {
        $state.overlayVisible = false;
    }

    emit('blur', event);
}

function onKeyUp(event) {
    if (props.feedback) {
        const value = event.target.value;
        const { meter, label } = checkPasswordStrength(value);

        $state.meter = meter;
        $state.infoText = label;

        if (event.code === 'Escape') {
            $state.overlayVisible && ($state.overlayVisible = false);

            return;
        }

        if (!$state.overlayVisible) {
            $state.overlayVisible = true;
        }
    }
}

function setPasswordMeter() {
    if (!$state.d_value) {
        $state.meter = null;
        $state.infoText = promptText.value;

        return;
    }

    const { meter, label } = checkPasswordStrength($state.d_value);

    $state.meter = meter;
    $state.infoText = label;

    if (!$state.overlayVisible) {
        $state.overlayVisible = true;
    }
}

function checkPasswordStrength(value) {
    let label = null;
    let meter = null;

    switch (testStrength(value)) {
        case 1:
            label = weakText.value;
            meter = {
                strength: 'weak',
                width: '33.33%'
            };
            break;

        case 2:
            label = mediumText.value;
            meter = {
                strength: 'medium',
                width: '66.66%'
            };
            break;

        case 3:
            label = strongText.value;
            meter = {
                strength: 'strong',
                width: '100%'
            };
            break;

        default:
            label = promptText.value;
            meter = null;
            break;
    }

    return { label, meter };
}

function onInvalid(event) {
    emit('invalid', event);
}

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($refs.input.$el, () => {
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

function overlayRef(el) {
    $fields.overlay = el;
}

function onMaskToggle() {
    const activeElement = document.activeElement;
    const shouldRefocus = activeElement === $refs.maskButton || activeElement === $refs.unmaskButton;

    $state.unmasked = !$state.unmasked;

    if (shouldRefocus) {
        nextTick(() => {
            ($state.unmasked ? $refs.maskButton : $refs.unmaskButton)?.focus();
        });
    }
}

function onClearClick(event) {
    const shouldRefocusInput = document.activeElement === $refs.clearButton;

    writeValue(null, {});

    if (shouldRefocusInput) {
        nextTick(() => {
            $refs.input?.$el?.focus();
        });
    }
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $el.value
    });
}

finishSetup({
    inputType,
    weakText,
    mediumText,
    strongText,
    promptText,
    hidePasswordText,
    showPasswordText,
    clearText,
    isClearIconVisible,
    overlayUniqueId,
    containerDataP,
    meterDataP,
    overlayDataP,
    onOverlayEnter,
    onOverlayLeave,
    onOverlayAfterLeave,
    alignOverlay,
    testStrength,
    onInput,
    onFocus,
    onBlur,
    onKeyUp,
    setPasswordMeter,
    checkPasswordStrength,
    onInvalid,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    overlayRef,
    onMaskToggle,
    onClearClick,
    onOverlayClick,
    $fields
});

onMounted(() => {
    $state.infoText = promptText.value;
    $fields.mediumCheckRegExp = new RegExp(props.mediumRegex);
    $fields.strongCheckRegExp = new RegExp(props.strongRegex);
});
onBeforeUnmount(() => {
    unbindResizeListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    if ($fields.overlay) {
        OverlayRegistry.unregister($fields.overlay);
        ZIndex.clear($fields.overlay);
        $fields.overlay = null;
    }
});
</script>
