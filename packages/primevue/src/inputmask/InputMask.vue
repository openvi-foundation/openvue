<template>
    <InputText
        :id="id"
        :value="currentVal"
        :class="inputClass"
        :readonly="readonly"
        :disabled="disabled"
        :invalid="invalid"
        :size="size"
        :name="name"
        :variant="variant"
        :placeholder="placeholder"
        :fluid="$fluid"
        :unstyled="unstyled"
        @input="onInput"
        @compositionend="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeyDown"
        @keypress="onKeyPress"
        @paste="onPaste"
        :pt="rootPTOptions"
    />
</template>

<script setup>
import { getUserAgent } from '@openuxkit/utils/dom';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import InputMaskStyle from 'openvue/inputmask/style';
import InputText from 'openvue/inputtext';
import { computed, mergeProps, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { inputMaskProps, inputMaskEmits } from './BaseInputMask.js';

defineOptions({ name: 'InputMask', inheritAttrs: false, components: { InputText } });

const props = defineProps(inputMaskProps);
const $state = reactive({});
const emit = defineEmits(inputMaskEmits);
const $base = useComponent({ name: 'InputMask', props, state: $state, style: InputMaskStyle, provides: ['$pcInputMask'] });
const { cx, ptm, ptmi, register, finishSetup } = $base;
const { formField, $filled, writeValue, $fluid } = useInput($base, props, emit, null);
Object.assign($state, {
    currentVal: ''
});
const { currentVal } = toRefs($state);
const $el = useRootElement();
const $fields = {
    focus: undefined,
    focusText: undefined,
    caretTimeoutId: undefined,
    oldVal: undefined,
    isValueChecked: undefined,
    tests: undefined,
    partialPosition: undefined,
    len: undefined,
    firstNonMaskPos: undefined,
    defs: undefined,
    androidChrome: undefined,
    lastRequiredNonMaskPos: undefined,
    buffer: undefined,
    defaultBuffer: undefined
};

const inputClass = computed(() => {
    return [cx('root'), props.class];
});
const rootPTOptions = computed(() => {
    return {
        root: mergeProps(ptm('pcInputText', ptmParams.value)['root'], ptmi('root', ptmParams.value))
    };
});
const ptmParams = computed(() => {
    return {
        context: {
            filled: $filled.value
        }
    };
});

function onInput(event) {
    // Check if the event is part of a text composition process (e.g., for Asian languages).
    // If event.isComposing is true, it means the user is still composing text and the input is not finalized.
    if (!event.isComposing) {
        if ($fields.androidChrome) handleAndroidInput(event);
        else handleInputChange(event);

        updateModelValue(event.target.value);
    }
}

function onFocus(event) {
    if (props.readonly) {
        return;
    }

    $fields.focus = true;
    $fields.focusText = $el.value.value;

    if (!$el.value.value || $el.value.value === $fields.defaultBuffer) {
        requestAnimationFrame(() => {
            if ($el.value === document.activeElement) {
                caret(0, 0);
            }
        });
    } else {
        let pos = checkVal();

        $fields.caretTimeoutId = setTimeout(() => {
            if ($el.value !== document.activeElement) {
                return;
            }

            writeBuffer();

            if (pos === props.mask.replace('?', '').length) {
                caret(0, pos);
            } else {
                caret(pos);
            }
        }, 10);
    }

    emit('focus', event);
}

function onBlur(event) {
    $fields.focus = false;
    checkVal();
    updateModelValue(event.target.value);

    if ($el.value.value !== $fields.focusText) {
        let e = document.createEvent('HTMLEvents');

        e.initEvent('change', true, false);
        $el.value.dispatchEvent(e);
    }

    emit('blur', event);
    formField.value.onBlur?.(event);
}

function onKeyDown(event) {
    if (props.readonly) {
        return;
    }

    let k = event.code,
        pos,
        begin,
        end;
    let iPhone = /iphone/i.test(getUserAgent());

    $fields.oldVal = $el.value.value;

    //backspace, delete, and escape get special treatment
    if (k === 'Backspace' || k === 'Delete' || (iPhone && k === 'Escape')) {
        pos = caret();
        begin = pos.begin;
        end = pos.end;

        if (end - begin === 0) {
            begin = k !== 'Delete' ? seekPrev(begin) : (end = seekNext(begin - 1));
            end = k === 'Delete' ? seekNext(end) : end;
        }

        clearBuffer(begin, end);
        shiftL(begin, end - 1);
        updateModelValue(event.target.value);

        event.preventDefault();
    } else if (k === 'Enter') {
        // enter
        $el.value.blur();
        updateModelValue(event.target.value);
    } else if (k === 'Escape') {
        // escape
        $el.value.value = $fields.focusText;
        caret(0, checkVal());
        updateModelValue(event.target.value);
        event.preventDefault();
    }

    emit('keydown', event);
}

function onKeyPress(event) {
    if (props.readonly) {
        return;
    }

    var k = event.code,
        pos = caret(),
        p,
        c,
        next,
        completed;

    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.key === 'CapsLock' || event.key === 'Escape' || event.key === 'Tab') {
        //Ignore
        return;
    } else if (k && k !== 'Enter') {
        if (pos.end - pos.begin !== 0) {
            clearBuffer(pos.begin, pos.end);
            shiftL(pos.begin, pos.end - 1);
        }

        p = seekNext(pos.begin - 1);

        if (p < $fields.len) {
            c = event.key;

            if ($fields.tests[p].test(c)) {
                shiftR(p);

                $fields.buffer[p] = c;
                writeBuffer();
                next = seekNext(p);

                if (/android/i.test(getUserAgent())) {
                    //Path for CSP Violation on FireFox OS 1.1
                    let proxy = () => {
                        caret(next);
                    };

                    setTimeout(proxy, 0);
                } else {
                    caret(next);
                }

                if (pos.begin <= $fields.lastRequiredNonMaskPos) {
                    completed = isCompleted();
                }
            }
        }

        event.preventDefault();
    }

    updateModelValue(event.target.value);

    if (completed) {
        emit('complete', event);
    }

    emit('keypress', event);
}

function onPaste(event) {
    handleInputChange(event);

    emit('paste', event);
}

function caret(first, last) {
    let range, begin, end;

    if (!$el.value.offsetParent || $el.value !== document.activeElement) {
        return;
    }

    if (typeof first === 'number') {
        begin = first;
        end = typeof last === 'number' ? last : begin;

        if ($el.value.setSelectionRange) {
            $el.value.setSelectionRange(begin, end);
        } else if ($el.value['createTextRange']) {
            range = $el.value['createTextRange']();
            range.collapse(true);
            range.moveEnd('character', end);
            range.moveStart('character', begin);
            range.select();
        }
    } else {
        if ($el.value.setSelectionRange) {
            begin = $el.value.selectionStart;
            end = $el.value.selectionEnd;
        } else if (document['selection'] && document['selection'].createRange) {
            range = document['selection'].createRange();
            begin = 0 - range.duplicate().moveStart('character', -100000);
            end = begin + range.text.length;
        }

        return { begin: begin, end: end };
    }
}

function isCompleted() {
    for (let i = $fields.firstNonMaskPos; i <= $fields.lastRequiredNonMaskPos; i++) {
        if ($fields.tests[i] && $fields.buffer[i] === getPlaceholder(i)) {
            return false;
        }
    }

    return true;
}

function getPlaceholder(i) {
    if (i < props.slotChar.length) {
        return props.slotChar.charAt(i);
    }

    return props.slotChar.charAt(0);
}

function seekNext(pos) {
    while (++pos < $fields.len && !$fields.tests[pos]);

    return pos;
}

function seekPrev(pos) {
    while (--pos >= 0 && !$fields.tests[pos]);

    return pos;
}

function shiftL(begin, end) {
    let i, j;

    if (begin < 0) {
        return;
    }

    for (i = begin, j = seekNext(end); i < $fields.len; i++) {
        if ($fields.tests[i]) {
            if (j < $fields.len && $fields.tests[i].test($fields.buffer[j])) {
                $fields.buffer[i] = $fields.buffer[j];
                $fields.buffer[j] = getPlaceholder(j);
            } else {
                break;
            }

            j = seekNext(j);
        }
    }

    writeBuffer();
    caret(Math.max($fields.firstNonMaskPos, begin));
}

function shiftR(pos) {
    let i, c, j, t;

    for (i = pos, c = getPlaceholder(pos); i < $fields.len; i++) {
        if ($fields.tests[i]) {
            j = seekNext(i);
            t = $fields.buffer[i];
            $fields.buffer[i] = c;

            if (j < $fields.len && $fields.tests[j].test(t)) {
                c = t;
            } else {
                break;
            }
        }
    }
}

function handleAndroidInput(event) {
    var curVal = $el.value.value;
    var pos = caret();

    if ($fields.oldVal && $fields.oldVal.length && $fields.oldVal.length > curVal.length) {
        // a deletion or backspace happened
        checkVal(true);
        while (pos.begin > 0 && !$fields.tests[pos.begin - 1]) pos.begin--;

        if (pos.begin === 0) {
            while (pos.begin < $fields.firstNonMaskPos && !$fields.tests[pos.begin]) pos.begin++;
        }

        caret(pos.begin, pos.begin);
    } else {
        checkVal(true);
        while (pos.begin < $fields.len && !$fields.tests[pos.begin]) pos.begin++;

        caret(pos.begin, pos.begin);
    }

    if (isCompleted()) {
        emit('complete', event);
    }
}

function clearBuffer(start, end) {
    let i;

    for (i = start; i < end && i < $fields.len; i++) {
        if ($fields.tests[i]) {
            $fields.buffer[i] = getPlaceholder(i);
        }
    }
}

function writeBuffer() {
    $el.value.value = $fields.buffer.join('');
}

function checkVal(allow) {
    $fields.isValueChecked = true;
    //try to place characters where they belong
    let test = $el.value.value,
        lastMatch = -1,
        i,
        c,
        pos;

    for (i = 0, pos = 0; i < $fields.len; i++) {
        if ($fields.tests[i]) {
            $fields.buffer[i] = getPlaceholder(i);

            while (pos++ < test.length) {
                c = test.charAt(pos - 1);

                if ($fields.tests[i].test(c)) {
                    $fields.buffer[i] = c;
                    lastMatch = i;
                    break;
                }
            }

            if (pos > test.length) {
                clearBuffer(i + 1, $fields.len);
                break;
            }
        } else {
            if ($fields.buffer[i] === test.charAt(pos)) {
                pos++;
            }

            if (i < $fields.partialPosition) {
                lastMatch = i;
            }
        }
    }

    if (allow) {
        writeBuffer();
    } else if (lastMatch + 1 < $fields.partialPosition) {
        if (props.autoClear || $fields.buffer.join('') === $fields.defaultBuffer) {
            // Invalid value. Remove it and replace it with the
            // mask, which is the default behavior.
            if ($el.value.value) $el.value.value = '';
            clearBuffer(0, $fields.len);
        } else {
            // Invalid value, but we opt to show the value to the
            // user and allow them to correct their mistake.
            writeBuffer();
        }
    } else {
        writeBuffer();
        $el.value.value = $el.value.value.substring(0, lastMatch + 1);
    }

    return $fields.partialPosition ? i : $fields.firstNonMaskPos;
}

function handleInputChange(event) {
    const isPasteEvent = event.type === 'paste';

    if (props.readonly || isPasteEvent) {
        return;
    }

    var pos = checkVal(true);

    caret(pos);
    updateModelValue(event.target.value);

    if (isCompleted()) {
        emit('complete', event);
    }
}

function getUnmaskedValue() {
    let unmaskedBuffer = [];

    for (let i = 0; i < $fields.buffer.length; i++) {
        let c = $fields.buffer[i];

        if ($fields.tests[i] && c !== getPlaceholder(i)) {
            unmaskedBuffer.push(c);
        }
    }

    return unmaskedBuffer.join('');
}

function unmaskValue(value) {
    let unmaskedBuffer = [];
    let thisbuffer = value.split('');

    for (let i = 0; i < thisbuffer.length; i++) {
        let c = thisbuffer[i];

        if ($fields.tests[i] && c !== getPlaceholder(i)) {
            unmaskedBuffer.push(c);
        }
    }

    return unmaskedBuffer.join('');
}

function updateModelValue(value) {
    if ($state.currentVal === value) return;
    const val = props.unmask ? getUnmaskedValue() : value;

    $state.currentVal = value;

    writeValue($fields.defaultBuffer !== val ? val : '');
}

function updateValue(updateModel = true) {
    if ($el.value) {
        if ($state.d_value == null) {
            $el.value.value = '';
            clearBuffer(0, $fields.len);
            updateModel && updateModelValue('');
        } else {
            $el.value.value = $state.d_value;
            checkVal();

            setTimeout(() => {
                if ($el.value) {
                    writeBuffer();
                    checkVal();

                    if (updateModel) updateModelValue($el.value.value);
                }
            }, 10);
        }

        $fields.focusText = $el.value.value;
    }
}

function initMask() {
    $fields.tests = [];
    $fields.partialPosition = props.mask ? props.mask.length : 0;
    $fields.len = props.mask ? props.mask.length : 0;
    $fields.firstNonMaskPos = null;
    $fields.defs = {
        9: '[0-9]',
        a: '[A-Za-z]',
        '*': '[A-Za-z0-9]'
    };

    let ua = getUserAgent();

    $fields.androidChrome = /chrome/i.test(ua) && /android/i.test(ua);

    let maskTokens = props.mask ? props.mask.split('') : '';

    for (let i = 0; i < maskTokens.length; i++) {
        let c = maskTokens[i];

        if (c === '?') {
            $fields.len--;
            $fields.partialPosition = i;
        } else if ($fields.defs[c]) {
            $fields.tests.push(new RegExp($fields.defs[c]));

            if ($fields.firstNonMaskPos === null) {
                $fields.firstNonMaskPos = $fields.tests.length - 1;
            }

            if (i < $fields.partialPosition) {
                $fields.lastRequiredNonMaskPos = $fields.tests.length - 1;
            }
        } else {
            $fields.tests.push(null);
        }
    }

    $fields.buffer = [];

    for (let i = 0; i < maskTokens.length; i++) {
        let c = maskTokens[i];

        if (c !== '?') {
            if ($fields.defs[c]) $fields.buffer.push(getPlaceholder(i));
            else $fields.buffer.push(c);
        }
    }

    $fields.defaultBuffer = $fields.buffer.join('');
    updateValue(false);
}

function isValueUpdated() {
    return props.unmask ? $state.d_value != getUnmaskedValue() : $fields.defaultBuffer !== $el.value.value && $el.value.value !== $state.d_value;
}

register({
    inputClass,
    rootPTOptions,
    ptmParams,
    onInput,
    onFocus,
    onBlur,
    onKeyDown,
    onKeyPress,
    onPaste,
    caret,
    isCompleted,
    getPlaceholder,
    seekNext,
    seekPrev,
    shiftL,
    shiftR,
    handleAndroidInput,
    clearBuffer,
    writeBuffer,
    checkVal,
    handleInputChange,
    getUnmaskedValue,
    unmaskValue,
    updateModelValue,
    updateValue,
    initMask,
    isValueUpdated,
    $fields
});

watch(
    () => props.mask,
    (newMask, oldMask) => {
        if (oldMask !== newMask) {
            initMask();
        }
    }
);
watch(
    () => props.disabled,
    (newValue, oldValue) => {
        if (newValue !== oldValue) {
            updateValue();
        }
    }
);

finishSetup();

onMounted(() => {
    initMask();
});
onUpdated(() => {
    if (isValueUpdated()) {
        updateValue();
    }
});
</script>
