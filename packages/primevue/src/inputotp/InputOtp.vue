<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <template v-for="i in length" :key="i">
            <slot :events="getTemplateEvents(i - 1)" :attrs="getTemplateAttrs(i - 1)" :index="i">
                <OtpInputText
                    :value="tokens[i - 1]"
                    :type="inputType"
                    :class="cx('pcInputText')"
                    :name="$formName ? $formName + '_' + (i - 1) : undefined"
                    :inputmode="inputMode"
                    :variant="variant"
                    :readonly="readonly"
                    :disabled="disabled"
                    :size="size"
                    :invalid="invalid"
                    :tabindex="tabindex"
                    :unstyled="unstyled"
                    @input="onInput($event, i - 1)"
                    @focus="onFocus($event)"
                    @blur="onBlur($event)"
                    @paste="onPaste($event)"
                    @keydown="onKeyDown($event)"
                    @click="onClick($event)"
                    :pt="ptm('pcInputText')"
                />
            </slot>
        </template>
    </div>
</template>

<script setup>
import { isTouchDevice } from '@openuxkit/utils/dom';
import { useComponent } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import InputOtpStyle from 'openvue/inputotp/style';
import InputText from 'openvue/inputtext';
import { computed, nextTick, reactive, toRefs, watch } from 'vue';
import { inputOtpProps, inputOtpEmits } from './BaseInputOtp.js';

defineOptions({ name: 'InputOtp', inheritAttrs: false, components: { OtpInputText: InputText } });

const props = defineProps(inputOtpProps);
const $state = reactive({});
const emit = defineEmits(inputOtpEmits);
const $base = useComponent({ name: 'InputOtp', props, state: $state, style: InputOtpStyle, provides: ['$pcInputOtp'] });
const { cx, ptm, ptmi, register, finishSetup } = $base;
const { $formName, writeValue } = useInput($base, props, emit);
Object.assign($state, {
    tokens: []
});
const { tokens } = toRefs($state);

const inputMode = computed(() => {
    return props.integerOnly ? 'numeric' : 'text';
});
const inputType = computed(() => {
    return props.mask ? 'password' : 'text';
});

function getTemplateAttrs(index) {
    return {
        value: $state.tokens[index]
    };
}

function getTemplateEvents(index) {
    return {
        input: (event) => onInput(event, index),
        keydown: (event) => onKeyDown(event),
        focus: (event) => onFocus(event),
        blur: (event) => onBlur(event),
        paste: (event) => onPaste(event)
    };
}

function onInput(event, index) {
    $state.tokens[index] = event.target.value;
    updateModel(event);

    if (event.inputType === 'deleteContentBackward') {
        moveToPrev(event);
    } else if (event.inputType === 'deleteContentForward') {
        nextTick(() => event.target.select());
    } else if (event.inputType === 'insertText' || (isTouchDevice() && event instanceof CustomEvent)) {
        moveToNext(event);
    }
}

function updateModel(event) {
    const newValue = $state.tokens.join('');

    writeValue(newValue, event);
    emit('change', {
        originalEvent: event,
        value: newValue
    });
}

function moveToPrev(event) {
    let prevInput = findPrevInput(event.target);

    if (prevInput) {
        prevInput.focus();
        prevInput.select();
    }
}

function moveToNext(event) {
    let nextInput = findNextInput(event.target);

    if (nextInput) {
        nextInput.focus();
        nextInput.select();
    }
}

function findNextInput(element) {
    let nextElement = element.nextElementSibling;

    if (!nextElement) return;

    return nextElement.nodeName === 'INPUT' ? nextElement : findNextInput(nextElement);
}

function findPrevInput(element) {
    let prevElement = element.previousElementSibling;

    if (!prevElement) return;

    return prevElement.nodeName === 'INPUT' ? prevElement : findPrevInput(prevElement);
}

function onFocus(event) {
    event.target.select();
    emit('focus', event);
}

function onBlur(event) {
    emit('blur', event);
}

function onClick(event) {
    setTimeout(() => event.target.select(), 1);
}

function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey) {
        return;
    }

    switch (event.key) {
        case 'ArrowLeft':
            moveToPrev(event);
            event.preventDefault();

            break;

        case 'ArrowUp':
        case 'ArrowDown':
            event.preventDefault();

            break;

        case 'Backspace':
            if (event.target.value.length === 0) {
                moveToPrev(event);
                event.preventDefault();
            }

            break;

        case 'ArrowRight':
            moveToNext(event);
            event.preventDefault();

            break;

        case 'Enter':
        case 'Tab':
            break;

        default:
            const target = event.target;
            const hasSelection = target.selectionStart !== target.selectionEnd;
            const isAtMaxLength = $state.tokens.join('').length >= props.length;
            const isValidKey = props.integerOnly ? /^[0-9]$/.test(event.key) : true;

            if (!isValidKey || (isAtMaxLength && event.key !== 'Delete' && !hasSelection)) {
                event.preventDefault();
            }

            break;
    }
}

function onPaste(event) {
    if (props.readonly || props.disabled) {
        return;
    }

    let paste = event.clipboardData.getData('text');

    if (paste.length) {
        let pastedCode = paste.substring(0, props.length);

        if (!props.integerOnly || !isNaN(pastedCode)) {
            $state.tokens = pastedCode.split('');
            updateModel(event);
        }
    }

    event.preventDefault();
}

register({ inputMode, inputType, getTemplateAttrs, getTemplateEvents, onInput, updateModel, moveToPrev, moveToNext, findNextInput, findPrevInput, onFocus, onBlur, onClick, onKeyDown, onPaste });

watch(
    () => props.modelValue,
    (newValue) => {
        $state.tokens = newValue ? newValue.split('') : new Array(props.length);
    },
    { immediate: true }
);

finishSetup();
</script>
