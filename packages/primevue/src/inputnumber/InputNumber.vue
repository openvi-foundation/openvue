<template>
    <span :class="cx('root')" v-bind="ptmi('root')" :data-p="dataP">
        <InputText
            ref="input"
            :id="inputId"
            :name="$formName"
            role="spinbutton"
            :class="[cx('pcInputText'), inputClass]"
            :style="inputStyle"
            :defaultValue="formattedValue"
            :aria-valuemin="min"
            :aria-valuemax="max"
            :aria-valuenow="d_value"
            :inputmode="mode === 'decimal' && !minFractionDigits ? 'numeric' : 'decimal'"
            :disabled="disabled"
            :readonly="readonly"
            :placeholder="placeholder"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :required="required"
            :size="size"
            :invalid="invalid"
            :variant="variant"
            @input="onUserInput"
            @keydown="onInputKeyDown"
            @keypress="onInputKeyPress"
            @paste="onPaste"
            @cut="onCut"
            @click="onInputClick"
            @focus="onInputFocus"
            @blur="onInputBlur"
            :pt="ptm('pcInputText')"
            :unstyled="unstyled"
            :data-p="dataP"
        />
        <slot v-if="showClear && buttonLayout !== 'vertical'" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick">
            <TimesIcon ref="clearIcon" :class="[cx('clearIcon')]" @click="onClearClick" v-bind="ptm('clearIcon')" />
        </slot>
        <span v-if="showButtons && buttonLayout === 'stacked'" :class="cx('buttonGroup')" v-bind="ptm('buttonGroup')" :data-p="dataP">
            <slot name="incrementbutton" :listeners="upButtonListeners">
                <button :class="[cx('incrementButton'), incrementButtonClass]" v-on="upButtonListeners" :disabled="disabled" :tabindex="-1" aria-hidden="true" type="button" v-bind="ptm('incrementButton')" :data-p="dataP">
                    <slot :name="$slots.incrementicon ? 'incrementicon' : 'incrementbuttonicon'">
                        <component :is="incrementIcon || incrementButtonIcon ? 'span' : 'AngleUpIcon'" :class="[incrementIcon, incrementButtonIcon]" v-bind="ptm('incrementIcon')" data-pc-section="incrementicon" />
                    </slot>
                </button>
            </slot>
            <slot name="decrementbutton" :listeners="downButtonListeners">
                <button :class="[cx('decrementButton'), decrementButtonClass]" v-on="downButtonListeners" :disabled="disabled" :tabindex="-1" aria-hidden="true" type="button" v-bind="ptm('decrementButton')" :data-p="dataP">
                    <slot :name="$slots.decrementicon ? 'decrementicon' : 'decrementbuttonicon'">
                        <component :is="decrementIcon || decrementButtonIcon ? 'span' : 'AngleDownIcon'" :class="[decrementIcon, decrementButtonIcon]" v-bind="ptm('decrementIcon')" data-pc-section="decrementicon" />
                    </slot>
                </button>
            </slot>
        </span>
        <slot name="incrementbutton" :listeners="upButtonListeners">
            <button
                v-if="showButtons && buttonLayout !== 'stacked'"
                :class="[cx('incrementButton'), incrementButtonClass]"
                v-on="upButtonListeners"
                :disabled="disabled"
                :tabindex="-1"
                aria-hidden="true"
                type="button"
                v-bind="ptm('incrementButton')"
                :data-p="dataP"
            >
                <slot :name="$slots.incrementicon ? 'incrementicon' : 'incrementbuttonicon'">
                    <component :is="incrementIcon || incrementButtonIcon ? 'span' : 'AngleUpIcon'" :class="[incrementIcon, incrementButtonIcon]" v-bind="ptm('incrementIcon')" data-pc-section="incrementicon" />
                </slot>
            </button>
        </slot>
        <slot name="decrementbutton" :listeners="downButtonListeners">
            <button
                v-if="showButtons && buttonLayout !== 'stacked'"
                :class="[cx('decrementButton'), decrementButtonClass]"
                v-on="downButtonListeners"
                :disabled="disabled"
                :tabindex="-1"
                aria-hidden="true"
                type="button"
                v-bind="ptm('decrementButton')"
                :data-p="dataP"
            >
                <slot :name="$slots.decrementicon ? 'decrementicon' : 'decrementbuttonicon'">
                    <component :is="decrementIcon || decrementButtonIcon ? 'span' : 'AngleDownIcon'" :class="[decrementIcon, decrementButtonIcon]" v-bind="ptm('decrementIcon')" data-pc-section="decrementicon" />
                </slot>
            </button>
        </slot>
        <!-- TODO: decrementButton* and incrementButton* are deprecated since v4.0-->
    </span>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { clearSelection, getSelection } from '@openuxkit/utils/dom';
import { isEmpty, isNotEmpty } from '@openuxkit/utils/object';
import { runSetupHook } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import AngleDownIcon from '@openvue/icons/angledown';
import AngleUpIcon from '@openvue/icons/angleup';
import TimesIcon from '@openvue/icons/times';
import InputNumberStyle from 'openvue/inputnumber/style';
import InputText from 'openvue/inputtext';
import { computed, onMounted, reactive, shallowReactive, toRef, toRefs, watch } from 'vue';
import { inputNumberProps, inputNumberEmits } from './BaseInputNumber.js';
import { getParserKey, rememberParser, restoreParser } from './NumberParserCache';
import { addDecimal, compareDecimal, negateDecimal, toDecimalString } from './InputNumberDecimal';

defineOptions({ name: 'InputNumber', inheritAttrs: false, components: { InputText, AngleUpIcon, AngleDownIcon, TimesIcon } });

const props = defineProps(inputNumberProps);
const $state = reactive({});
const emit = defineEmits(inputNumberEmits);
const $base = useComponent({ name: 'InputNumber', props, state: $state, style: InputNumberStyle, provides: ['$pcInputNumber'] });
const { cx, ptm, ptmi, register, finishSetup } = $base;
const { formField, $formName, $filled, $invalid, writeValue, $variant, $fluid } = useInput($base, props, emit, null);
Object.assign($state, {
    d_modelValue: $state.d_value,
    focused: false
});
const { d_modelValue, focused } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['input', 'clearIcon']);
// Keep the exposed formatter current when the parser is rebuilt.
const $fields = shallowReactive({
    numberFormat: undefined,
    _numeral: undefined,
    _decimal: undefined,
    _group: undefined,
    _minusSign: undefined,
    _currency: undefined,
    _suffix: undefined,
    _prefix: undefined,
    _index: undefined,
    groupChar: undefined,
    isSpecialChar: undefined,
    prefixChar: undefined,
    suffixChar: undefined,
    timer: undefined,
    lastValue: undefined
});

const upButtonListeners = computed(() => {
    return {
        mousedown: (event) => onUpButtonMouseDown(event),
        mouseup: (event) => onUpButtonMouseUp(event),
        mouseleave: (event) => onUpButtonMouseLeave(event),
        keydown: (event) => onUpButtonKeyDown(event),
        keyup: (event) => onUpButtonKeyUp(event)
    };
});
const downButtonListeners = computed(() => {
    return {
        mousedown: (event) => onDownButtonMouseDown(event),
        mouseup: (event) => onDownButtonMouseUp(event),
        mouseleave: (event) => onDownButtonMouseLeave(event),
        keydown: (event) => onDownButtonKeyDown(event),
        keyup: (event) => onDownButtonKeyUp(event)
    };
});
const formattedValue = computed(() => {
    const val = !$state.d_value && !props.allowEmpty ? 0 : $state.d_value;

    return formatValue(val);
});
const getFormatter = computed(() => {
    return $fields.numberFormat;
});
const dataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        fluid: $fluid.value,
        filled: $variant.value === 'filled',
        [props.size]: props.size,
        [props.buttonLayout]: props.showButtons && props.buttonLayout
    });
});

function getOptions() {
    return {
        localeMatcher: props.localeMatcher,
        style: props.mode,
        currency: props.currency,
        currencyDisplay: props.currencyDisplay,
        useGrouping: props.useGrouping,
        minimumFractionDigits: props.minFractionDigits,
        maximumFractionDigits: props.maxFractionDigits,
        roundingMode: props.roundingMode
    };
}

function constructParser() {
    const options = getOptions();
    const key = getParserKey(props.locale, options, props.prefix, props.suffix);

    if (restoreParser(key, $fields)) return;
    $fields.numberFormat = new Intl.NumberFormat(props.locale, options);
    const numerals = [...new Intl.NumberFormat(props.locale, { useGrouping: false }).format(9876543210)].reverse();

    $fields._numeral = new RegExp(`[${numerals.join('')}]`, 'g');
    $fields._group = getGroupingExpression();
    $fields._minusSign = getMinusSignExpression();
    $fields._decimal = getDecimalExpression();
    $fields._currency = getCurrencyExpression();
    $fields._suffix = getSuffixExpression();
    $fields._prefix = getPrefixExpression();
    rememberParser(key, $fields, numerals);
}

function updateConstructParser(newValue, oldValue) {
    if (newValue !== oldValue) {
        constructParser();
    }
}

function escapeRegExp(text) {
    return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

function getDecimalExpression() {
    const formatter = new Intl.NumberFormat(props.locale, { ...getOptions(), useGrouping: false });
    const decimal = formatter.formatToParts(1.1).find((part) => part.type === 'decimal');

    return new RegExp(`[${decimal ? decimal.value : ''}]`, 'g');
}

function getGroupingExpression() {
    const formatter = new Intl.NumberFormat(props.locale, { useGrouping: true });

    $fields.groupChar = formatter.format(1000000).trim().replace($fields._numeral, '').charAt(0);

    return new RegExp(`[${$fields.groupChar}]`, 'g');
}

function getMinusSignExpression() {
    const formatter = new Intl.NumberFormat(props.locale, { useGrouping: false });

    return new RegExp(`[${formatter.format(-1).trim().replace($fields._numeral, '')}]`, 'g');
}

function getCurrencyExpression() {
    if (props.currency) {
        const formatter = new Intl.NumberFormat(props.locale, { style: 'currency', currency: props.currency, currencyDisplay: props.currencyDisplay, minimumFractionDigits: 0, maximumFractionDigits: 0, roundingMode: props.roundingMode });

        return new RegExp(`[${formatter.format(1).replace(/\s/g, '').replace($fields._numeral, '').replace($fields._group, '').replace($fields._decimal, '')}]`, 'g');
    }

    return new RegExp(`[]`, 'g');
}

function getPrefixExpression() {
    if (props.prefix) {
        $fields.prefixChar = props.prefix;
    } else {
        const formatter = new Intl.NumberFormat(props.locale, { style: props.mode, currency: props.currency, currencyDisplay: props.currencyDisplay });
        const one = new Intl.NumberFormat(props.locale).format(1);

        $fields.prefixChar = formatter.format(1).split(one)[0];
    }

    return new RegExp(`${escapeRegExp($fields.prefixChar || '')}`, 'g');
}

function getSuffixExpression() {
    if (props.suffix) {
        $fields.suffixChar = props.suffix;
    } else {
        const formatter = new Intl.NumberFormat(props.locale, { style: props.mode, currency: props.currency, currencyDisplay: props.currencyDisplay, minimumFractionDigits: 0, maximumFractionDigits: 0, roundingMode: props.roundingMode });
        const one = new Intl.NumberFormat(props.locale).format(1);

        $fields.suffixChar = formatter.format(1).split(one)[1];
    }

    return new RegExp(`${escapeRegExp($fields.suffixChar || '')}`, 'g');
}

function formatValue(value) {
    if (value != null) {
        if (value === '-') {
            // Minus sign
            return value;
        }

        // Intl.NumberFormat formats decimal strings exactly; '-0' is kept so the typed minus survives
        let valueStr = value === '-0' ? value : (toDecimalString(value) ?? value);

        if (props.format) {
            const formatter = $fields.numberFormat || new Intl.NumberFormat(props.locale, getOptions());
            let formattedValue = formatter.format(valueStr);

            if (props.prefix) {
                formattedValue = props.prefix + formattedValue;
            }

            if (props.suffix) {
                formattedValue = formattedValue + props.suffix;
            }

            return formattedValue;
        }

        return valueStr.toString();
    }

    return '';
}

function parseValue(text) {
    let filteredText = text
        .replace($fields._suffix, '')
        .replace($fields._prefix, '')
        .trim()
        .replace(/\s/g, '')
        .replace($fields._currency, '')
        .replace($fields._group, '')
        .replace($fields._minusSign, '-')
        .replace($fields._decimal, '.')
        .replace($fields._numeral, $fields._index);

    if (filteredText) {
        if (filteredText === '-')
            // Minus sign
            return filteredText;

        // kept as a decimal string, +filteredText would round past Number.MAX_SAFE_INTEGER
        let parsedValue = toDecimalString(filteredText);

        // keep the minus of '-0' until the fraction is typed
        return parsedValue === '0' && filteredText.startsWith('-') ? '-0' : parsedValue;
    }

    return null;
}

function repeat(event, interval, dir) {
    if (props.readonly) {
        return;
    }

    let i = interval || 500;

    clearTimer();
    $fields.timer = setTimeout(() => {
        repeat(event, 40, dir);
    }, i);

    spin(event, dir);
}

function spin(event, dir) {
    if ($refs.input) {
        let step = (dir < 0 ? negateDecimal(props.step) : toDecimalString(props.step)) ?? '0';
        let inputValue = $refs.input.$el.value;
        let parsedValue = parseValue(inputValue);
        let currentValue = parsedValue === null || parsedValue === '-' ? '0' : parsedValue;
        let newValue = validateValue(addDecimal(currentValue, step));

        updateInput(newValue, null, 'spin');
        updateModel(event, newValue);

        // formatted text on purpose, re-parsing a plain decimal breaks locales that group with '.'
        handleOnInput(event, inputValue, newValue);
    }
}

function onUpButtonMouseDown(event) {
    if (!props.disabled) {
        $refs.input.$el.focus();
        repeat(event, null, 1);
        event.preventDefault();
    }
}

function onUpButtonMouseUp() {
    if (!props.disabled) {
        clearTimer();
    }
}

function onUpButtonMouseLeave() {
    if (!props.disabled) {
        clearTimer();
    }
}

function onUpButtonKeyUp() {
    if (!props.disabled) {
        clearTimer();
    }
}

function onUpButtonKeyDown(event) {
    if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
        repeat(event, null, 1);
    }
}

function onDownButtonMouseDown(event) {
    if (!props.disabled) {
        $refs.input.$el.focus();
        repeat(event, null, -1);
        event.preventDefault();
    }
}

function onDownButtonMouseUp() {
    if (!props.disabled) {
        clearTimer();
    }
}

function onDownButtonMouseLeave() {
    if (!props.disabled) {
        clearTimer();
    }
}

function onDownButtonKeyUp() {
    if (!props.disabled) {
        clearTimer();
    }
}

function onDownButtonKeyDown(event) {
    if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
        repeat(event, null, -1);
    }
}

function onUserInput() {
    if ($fields.isSpecialChar) {
        $refs.input.$el.value = $fields.lastValue;
    }

    $fields.isSpecialChar = false;
}

function onInputKeyDown(event) {
    if (props.readonly) {
        return;
    }

    // block composition input
    if (event.isComposing) {
        return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey) {
        $fields.isSpecialChar = true;
        $fields.lastValue = $refs.input.$el.value;

        return;
    }

    $fields.lastValue = event.target.value;

    let selectionStart = event.target.selectionStart;
    let selectionEnd = event.target.selectionEnd;
    let selectionRange = selectionEnd - selectionStart;
    let inputValue = event.target.value;
    let newValueStr = null;
    const code = event.code || event.key;

    switch (code) {
        case 'ArrowUp':
            spin(event, 1);
            event.preventDefault();
            break;

        case 'ArrowDown':
            spin(event, -1);
            event.preventDefault();
            break;

        case 'ArrowLeft':
            if (selectionRange > 1) {
                const cursorPosition = isNumeralChar(inputValue.charAt(selectionStart)) ? selectionStart + 1 : selectionStart + 2;

                $refs.input.$el.setSelectionRange(cursorPosition, cursorPosition);
            } else if (!isNumeralChar(inputValue.charAt(selectionStart - 1))) {
                event.preventDefault();
            }

            break;

        case 'ArrowRight':
            if (selectionRange > 1) {
                const cursorPosition = selectionEnd - 1;

                $refs.input.$el.setSelectionRange(cursorPosition, cursorPosition);
            } else if (!isNumeralChar(inputValue.charAt(selectionStart))) {
                event.preventDefault();
            }

            break;

        case 'Tab':
        case 'Enter':
        case 'NumpadEnter':
            newValueStr = validateValue(parseValue(inputValue));
            $refs.input.$el.value = formatValue(newValueStr);
            $refs.input.$el.setAttribute('aria-valuenow', newValueStr);
            updateModel(event, newValueStr);
            break;

        case 'Backspace': {
            event.preventDefault();

            if (selectionStart === selectionEnd) {
                if (selectionStart >= inputValue.length && $fields.suffixChar !== null) {
                    selectionStart = inputValue.length - $fields.suffixChar.length;
                    $refs.input.$el.setSelectionRange(selectionStart, selectionStart);
                }

                const deleteChar = inputValue.charAt(selectionStart - 1);
                const { decimalCharIndex, decimalCharIndexWithoutPrefix } = getDecimalCharIndexes(inputValue);

                if (isNumeralChar(deleteChar)) {
                    const decimalLength = getDecimalLength(inputValue);

                    if ($fields._group.test(deleteChar)) {
                        $fields._group.lastIndex = 0;
                        newValueStr = inputValue.slice(0, selectionStart - 2) + inputValue.slice(selectionStart - 1);
                    } else if ($fields._decimal.test(deleteChar)) {
                        $fields._decimal.lastIndex = 0;

                        if (decimalLength) {
                            $refs.input.$el.setSelectionRange(selectionStart - 1, selectionStart - 1);
                        } else {
                            newValueStr = inputValue.slice(0, selectionStart - 1) + inputValue.slice(selectionStart);
                        }
                    } else if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
                        const insertedText = isDecimalMode() && (props.minFractionDigits || 0) < decimalLength ? '' : '0';

                        newValueStr = inputValue.slice(0, selectionStart - 1) + insertedText + inputValue.slice(selectionStart);
                    } else if (decimalCharIndexWithoutPrefix === 1) {
                        newValueStr = inputValue.slice(0, selectionStart - 1) + '0' + inputValue.slice(selectionStart);
                        newValueStr = compareDecimal(parseValue(newValueStr), 0) === 1 ? newValueStr : '';
                    } else {
                        newValueStr = inputValue.slice(0, selectionStart - 1) + inputValue.slice(selectionStart);
                    }
                }

                updateValue(event, newValueStr, null, 'delete-single');
            } else {
                newValueStr = deleteRange(inputValue, selectionStart, selectionEnd);
                updateValue(event, newValueStr, null, 'delete-range');
            }

            break;
        }

        case 'Delete':
            event.preventDefault();

            if (selectionStart === selectionEnd) {
                const deleteChar = inputValue.charAt(selectionStart);
                const { decimalCharIndex, decimalCharIndexWithoutPrefix } = getDecimalCharIndexes(inputValue);

                if (isNumeralChar(deleteChar)) {
                    const decimalLength = getDecimalLength(inputValue);

                    if ($fields._group.test(deleteChar)) {
                        $fields._group.lastIndex = 0;
                        newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 2);
                    } else if ($fields._decimal.test(deleteChar)) {
                        $fields._decimal.lastIndex = 0;

                        if (decimalLength) {
                            $refs.input.$el.setSelectionRange(selectionStart + 1, selectionStart + 1);
                        } else {
                            newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 1);
                        }
                    } else if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
                        const insertedText = isDecimalMode() && (props.minFractionDigits || 0) < decimalLength ? '' : '0';

                        newValueStr = inputValue.slice(0, selectionStart) + insertedText + inputValue.slice(selectionStart + 1);
                    } else if (decimalCharIndexWithoutPrefix === 1) {
                        newValueStr = inputValue.slice(0, selectionStart) + '0' + inputValue.slice(selectionStart + 1);
                        newValueStr = compareDecimal(parseValue(newValueStr), 0) === 1 ? newValueStr : '';
                    } else {
                        newValueStr = inputValue.slice(0, selectionStart) + inputValue.slice(selectionStart + 1);
                    }
                }

                updateValue(event, newValueStr, null, 'delete-back-single');
            } else {
                newValueStr = deleteRange(inputValue, selectionStart, selectionEnd);
                updateValue(event, newValueStr, null, 'delete-range');
            }

            break;

        case 'Home':
            event.preventDefault();

            if (isNotEmpty(props.min)) {
                updateModel(event, props.min);
            }

            break;

        case 'End':
            event.preventDefault();

            if (isNotEmpty(props.max)) {
                updateModel(event, props.max);
            }

            break;

        default:
            break;
    }
}

function onInputKeyPress(event) {
    // Safari also sends keypress for Cmd/Ctrl shortcuts.
    if (props.readonly || event.ctrlKey || event.metaKey) {
        return;
    }

    let char = event.key.replace($fields._numeral, $fields._index);
    let localIsDecimalSign = isDecimalSign(char);
    const localIsMinusSign = isMinusSign(char);

    if (event.code !== 'Enter') {
        event.preventDefault();
    }

    if ((Number(char) >= 0 && Number(char) <= 9) || localIsMinusSign || localIsDecimalSign) {
        insert(event, char, { isDecimalSign: localIsDecimalSign, isMinusSign: localIsMinusSign });
    }
}

function onPaste(event) {
    // A cancelled paste has no input event to reset the Ctrl/Cmd flag.
    $fields.isSpecialChar = false;

    if (props.readonly || props.disabled) {
        return;
    }

    event.preventDefault();
    const data = (event.clipboardData || window['clipboardData']).getData('Text');

    if (data) {
        const filteredData = parseValue(data);

        // Do not silently round pasted fractions to whole numbers.
        if (filteredData == null || ($fields.numberFormat.resolvedOptions().maximumFractionDigits === 0 && String(filteredData).includes('.'))) return;

        insert(event, filteredData.toString());
    }
}

function onCut(event) {
    $fields.isSpecialChar = false;
    if (props.readonly || props.disabled || !event.clipboardData) return;

    const { selectionStart, selectionEnd, value } = $refs.input.$el;

    if (selectionStart === selectionEnd) return;

    event.preventDefault();
    event.clipboardData.setData('text/plain', value.slice(selectionStart, selectionEnd));
    updateValue(event, deleteRange(value, selectionStart, selectionEnd), null, 'delete-range');
}

function onClearClick(event) {
    updateModel(event, null);
    $refs.input.$el.focus();
}

function allowMinusSign() {
    return props.min === null || compareDecimal(props.min, 0) === -1;
}

function isMinusSign(char) {
    if ($fields._minusSign.test(char) || char === '-') {
        $fields._minusSign.lastIndex = 0;

        return true;
    }

    return false;
}

function isDecimalSign(char) {
    if ((props.locale?.includes('fr') && ['.', ','].includes(char)) || $fields._decimal.test(char)) {
        $fields._decimal.lastIndex = 0;

        return true;
    }

    return false;
}

function isDecimalMode() {
    return props.mode === 'decimal';
}

function getDecimalCharIndexes(val) {
    let decimalCharIndex = val.search($fields._decimal);

    $fields._decimal.lastIndex = 0;

    const filteredVal = val.replace($fields._prefix, '').trim().replace(/\s/g, '').replace($fields._currency, '');
    const decimalCharIndexWithoutPrefix = filteredVal.search($fields._decimal);

    $fields._decimal.lastIndex = 0;

    return { decimalCharIndex, decimalCharIndexWithoutPrefix };
}

function getCharIndexes(val) {
    const decimalCharIndex = val.search($fields._decimal);

    $fields._decimal.lastIndex = 0;
    const minusCharIndex = val.search($fields._minusSign);

    $fields._minusSign.lastIndex = 0;
    const suffixCharIndex = val.search($fields._suffix);

    $fields._suffix.lastIndex = 0;
    const currencyCharIndex = val.search($fields._currency);

    $fields._currency.lastIndex = 0;

    return { decimalCharIndex, minusCharIndex, suffixCharIndex, currencyCharIndex };
}

function insert(event, text, sign = { isDecimalSign: false, isMinusSign: false }) {
    const minusCharIndexOnText = text.search($fields._minusSign);

    $fields._minusSign.lastIndex = 0;

    if (!allowMinusSign() && minusCharIndexOnText !== -1) {
        return;
    }

    const selectionStart = $refs.input.$el.selectionStart;
    const selectionEnd = $refs.input.$el.selectionEnd;
    let inputValue = $refs.input.$el.value.trim();
    const { decimalCharIndex, minusCharIndex, suffixCharIndex, currencyCharIndex } = getCharIndexes(inputValue);
    let newValueStr;

    if (sign.isMinusSign) {
        const isNewMinusSign = minusCharIndex === -1;

        if (selectionStart === 0 || selectionStart === currencyCharIndex + 1) {
            newValueStr = inputValue;

            if (isNewMinusSign || selectionEnd !== 0) {
                newValueStr = insertText(inputValue, text, 0, selectionEnd);
            }

            updateValue(event, newValueStr, text, 'insert');
        }
    } else if (sign.isDecimalSign) {
        if (decimalCharIndex > 0 && selectionStart === decimalCharIndex) {
            updateValue(event, inputValue, text, 'insert');
        } else if (decimalCharIndex > selectionStart && decimalCharIndex < selectionEnd) {
            newValueStr = insertText(inputValue, text, selectionStart, selectionEnd);
            updateValue(event, newValueStr, text, 'insert');
        } else if (decimalCharIndex === -1 && props.maxFractionDigits) {
            newValueStr = insertText(inputValue, text, selectionStart, selectionEnd);
            updateValue(event, newValueStr, text, 'insert');
        }
    } else {
        const maxFractionDigits = $fields.numberFormat.resolvedOptions().maximumFractionDigits;
        const operation = selectionStart !== selectionEnd ? 'range-insert' : 'insert';

        if (decimalCharIndex > 0 && selectionStart > decimalCharIndex) {
            if (selectionStart + text.length - (decimalCharIndex + 1) <= maxFractionDigits) {
                const charIndex = currencyCharIndex >= selectionStart ? currencyCharIndex - 1 : suffixCharIndex >= selectionStart ? suffixCharIndex : inputValue.length;

                newValueStr = inputValue.slice(0, selectionStart) + text + inputValue.slice(selectionStart + text.length, charIndex) + inputValue.slice(charIndex);
                updateValue(event, newValueStr, text, operation);
            }
        } else {
            newValueStr = insertText(inputValue, text, selectionStart, selectionEnd);
            updateValue(event, newValueStr, text, operation);
        }
    }
}

function insertText(value, text, start, end) {
    let textSplit = text === '.' ? text : text.split('.');

    if (textSplit.length === 2) {
        const decimalCharIndex = value.slice(start, end).search($fields._decimal);

        $fields._decimal.lastIndex = 0;

        return decimalCharIndex > 0 ? value.slice(0, start) + formatValue(text) + value.slice(end) : formatValue(text) || value;
    } else if (end - start === value.length) {
        return formatValue(text);
    } else if (start === 0) {
        return text + value.slice(end);
    } else if (end === value.length) {
        return value.slice(0, start) + text;
    } else {
        return value.slice(0, start) + text + value.slice(end);
    }
}

function deleteRange(value, start, end) {
    let newValueStr;

    if (end - start === value.length) newValueStr = '';
    else if (start === 0) newValueStr = value.slice(end);
    else if (end === value.length) newValueStr = value.slice(0, start);
    else newValueStr = value.slice(0, start) + value.slice(end);

    return newValueStr;
}

function initCursor() {
    let selectionStart = $refs.input.$el.selectionStart;
    let inputValue = $refs.input.$el.value;
    let valueLength = inputValue.length;
    let index = null;

    // remove prefix
    let prefixLength = ($fields.prefixChar || '').length;

    inputValue = inputValue.replace($fields._prefix, '');
    selectionStart = selectionStart - prefixLength;

    let char = inputValue.charAt(selectionStart);

    if (isNumeralChar(char)) {
        return selectionStart + prefixLength;
    }

    //left
    let i = selectionStart - 1;

    while (i >= 0) {
        char = inputValue.charAt(i);

        if (isNumeralChar(char)) {
            index = i + prefixLength;
            break;
        } else {
            i--;
        }
    }

    if (index !== null) {
        $refs.input.$el.setSelectionRange(index + 1, index + 1);
    } else {
        i = selectionStart;

        while (i < valueLength) {
            char = inputValue.charAt(i);

            if (isNumeralChar(char)) {
                index = i + prefixLength;
                break;
            } else {
                i++;
            }
        }

        if (index !== null) {
            $refs.input.$el.setSelectionRange(index, index);
        }
    }

    return index || 0;
}

function onInputClick() {
    const currentValue = $refs.input.$el.value;

    if (!props.readonly && currentValue !== getSelection()) {
        initCursor();
    }
}

function isNumeralChar(char) {
    if (char.length === 1 && ($fields._numeral.test(char) || $fields._decimal.test(char) || $fields._group.test(char) || $fields._minusSign.test(char))) {
        resetRegex();

        return true;
    }

    return false;
}

function resetRegex() {
    $fields._numeral.lastIndex = 0;
    $fields._decimal.lastIndex = 0;
    $fields._group.lastIndex = 0;
    $fields._minusSign.lastIndex = 0;
}

function updateValue(event, valueStr, insertedValueStr, operation) {
    let currentValue = $refs.input.$el.value;
    let newValue = null;

    if (valueStr != null) {
        newValue = parseValue(valueStr);
        newValue = !newValue && !props.allowEmpty ? 0 : newValue;
        updateInput(newValue, insertedValueStr, operation, valueStr);

        handleOnInput(event, currentValue, newValue);
    }
}

function handleOnInput(event, currentValue, newValue) {
    if (isValueChanged(currentValue, newValue)) {
        // same type as the model value, a lone minus is passed through
        let value = newValue === '-' ? newValue : toModelValue(newValue);

        emit('input', { originalEvent: event, value, formattedValue: currentValue });
        formField.value.onInput?.({ originalEvent: event, value });
    }
}

function isValueChanged(currentValue, newValue) {
    if (newValue === null && currentValue !== null) {
        return true;
    }

    if (newValue != null) {
        let parsedCurrentValue = typeof currentValue === 'string' ? parseValue(currentValue) : currentValue;

        let result = compareDecimal(newValue, parsedCurrentValue);

        // not a decimal on either side, e.g. a lone minus: compare as before
        return result === null ? newValue !== parsedCurrentValue : result !== 0;
    }

    return false;
}

function validateValue(value) {
    if (value === '-' || value == null) {
        return null;
    }

    value = toDecimalString(value);

    if (value === null) {
        return null;
    }

    // exact comparison, so bounds past Number.MAX_SAFE_INTEGER are honoured
    if (props.min != null && compareDecimal(value, props.min) === -1) {
        return toDecimalString(props.min);
    }

    if (props.max != null && compareDecimal(value, props.max) === 1) {
        return toDecimalString(props.max);
    }

    return value;
}

function updateInput(value, insertedValueStr, operation, valueStr) {
    insertedValueStr = insertedValueStr || '';

    let inputValue = $refs.input.$el.value;
    let newValue = formatValue(value);
    let currentLength = inputValue.length;

    if (newValue !== valueStr) {
        newValue = concatValues(newValue, valueStr);
    }

    if (currentLength === 0) {
        $refs.input.$el.value = newValue;
        $refs.input.$el.setSelectionRange(0, 0);
        const index = initCursor();
        const selectionEnd = index + insertedValueStr.length;

        $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
    } else {
        let selectionStart = $refs.input.$el.selectionStart;
        let selectionEnd = $refs.input.$el.selectionEnd;

        $refs.input.$el.value = newValue;
        let newLength = newValue.length;

        if (operation === 'range-insert') {
            const startValue = parseValue((inputValue || '').slice(0, selectionStart));
            const startValueStr = startValue !== null ? startValue.toString() : '';
            const startExpr = startValueStr.split('').join(`(${$fields.groupChar})?`);
            const sRegex = new RegExp(startExpr, 'g');

            sRegex.test(newValue);

            const tExpr = insertedValueStr.split('').join(`(${$fields.groupChar})?`);
            const tRegex = new RegExp(tExpr, 'g');

            tRegex.test(newValue.slice(sRegex.lastIndex));

            selectionEnd = sRegex.lastIndex + tRegex.lastIndex;
            $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
        } else if (newLength === currentLength) {
            if (operation === 'insert') {
                const droppedLength = valueStr ? Math.max(0, valueStr.length - newLength) : 0;

                selectionEnd = selectionEnd + 1 - droppedLength;
                $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
            } else if (operation === 'delete-back-single') {
                $refs.input.$el.setSelectionRange(selectionEnd + 1, selectionEnd + 1);
            } else if (operation === 'delete-single') {
                $refs.input.$el.setSelectionRange(selectionEnd - 1, selectionEnd - 1);
            } else if (operation === 'delete-range' || operation === 'spin') {
                $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
            }
        } else if (operation === 'delete-back-single') {
            let prevChar = inputValue.charAt(selectionEnd - 1);
            let nextChar = inputValue.charAt(selectionEnd);
            let diff = currentLength - newLength;
            let isGroupChar = $fields._group.test(nextChar);

            if (isGroupChar && diff === 1) {
                selectionEnd += 1;
            } else if (!isGroupChar && isNumeralChar(prevChar)) {
                selectionEnd += -1 * diff + 1;
            }

            $fields._group.lastIndex = 0;
            $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
        } else if (inputValue === '-' && operation === 'insert') {
            $refs.input.$el.setSelectionRange(0, 0);
            const index = initCursor();
            const selectionEnd = index + insertedValueStr.length + 1;

            $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
        } else {
            selectionEnd = selectionEnd + (newLength - currentLength);
            $refs.input.$el.setSelectionRange(selectionEnd, selectionEnd);
        }
    }

    $refs.input.$el.setAttribute('aria-valuenow', value);

    if ($refs.clearIcon?.$el?.style) {
        $refs.clearIcon.$el.style.display = isEmpty(newValue) ? 'none' : 'block';
    }
}

function concatValues(val1, val2) {
    if (val1 && val2) {
        let decimalCharIndex = val2.search($fields._decimal);

        $fields._decimal.lastIndex = 0;

        if ($fields.suffixChar) {
            return decimalCharIndex !== -1 ? val1.replace($fields.suffixChar, '').split($fields._decimal)[0] + val2.replace($fields.suffixChar, '').slice(decimalCharIndex) + $fields.suffixChar : val1;
        } else {
            return decimalCharIndex !== -1 ? val1.split($fields._decimal)[0] + val2.slice(decimalCharIndex) : val1;
        }
    }

    return val1;
}

function getDecimalLength(value) {
    if (value) {
        const valueSplit = value.split($fields._decimal);

        if (valueSplit.length === 2) {
            return valueSplit[1].replace($fields._suffix, '').trim().replace(/\s/g, '').replace($fields._currency, '').length;
        }
    }

    return 0;
}

function roundValue(value, roundingMode) {
    let options = $fields.numberFormat.resolvedOptions();
    let formatter = new Intl.NumberFormat('en-US', {
        useGrouping: false,
        minimumFractionDigits: options.minimumFractionDigits,
        maximumFractionDigits: options.maximumFractionDigits,
        roundingMode: roundingMode ?? options.roundingMode
    });

    return toDecimalString(formatter.format(value));
}

function fitValue(value) {
    // past Number.MAX_VALUE the format can only show ∞
    if (compareDecimal(value, Number.MAX_VALUE) === 1) {
        value = toDecimalString(Number.MAX_VALUE);
    } else if (compareDecimal(value, -Number.MAX_VALUE) === -1) {
        value = toDecimalString(-Number.MAX_VALUE);
    }

    // without a format the field shows the value as it is
    if (!props.format) {
        return value;
    }

    let roundedValue = roundValue(value);

    // a bound finer than the format rounds towards the inside, so the value stays within min and max
    if (props.max != null && compareDecimal(roundedValue, props.max) === 1) {
        return roundValue(value, 'floor');
    }

    if (props.min != null && compareDecimal(roundedValue, props.min) === -1) {
        return roundValue(value, 'ceil');
    }

    return roundedValue;
}

function toModelValue(value) {
    let valueStr = toDecimalString(value);

    if (valueStr === null) {
        return null;
    }

    // the model holds what the field shows
    valueStr = fitValue(valueStr);

    let numberValue = Number(valueStr);

    // a number whenever it holds every digit, the decimal string only when it would not
    return toDecimalString(numberValue) === valueStr ? numberValue : valueStr;
}

function updateModel(event, value) {
    writeValue(toModelValue(value), event);
}

function onInputFocus(event) {
    $state.focused = true;

    if (!props.disabled && !props.readonly && $refs.input.$el.value !== getSelection() && props.highlightOnFocus) {
        event.target.select();
    }

    emit('focus', event);
}

function onInputBlur(event) {
    $state.focused = false;

    let input = event.target;
    let newValue = validateValue(parseValue(input.value));

    emit('blur', { originalEvent: event, value: input.value });
    formField.value.onBlur?.(event);

    input.value = formatValue(newValue);
    input.setAttribute('aria-valuenow', newValue);
    updateModel(event, newValue);

    if (!props.disabled && !props.readonly && props.highlightOnFocus) {
        clearSelection();
    }
}

function clearTimer() {
    if ($fields.timer) {
        clearTimeout($fields.timer);
    }
}

function maxBoundry() {
    // null means no value or no bound, `null >= 0` would disable the button
    let result = compareDecimal($state.d_value, props.max);

    return result !== null && result >= 0;
}

function minBoundry() {
    let result = compareDecimal($state.d_value, props.min);

    return result !== null && result <= 0;
}

register({
    upButtonListeners,
    downButtonListeners,
    formattedValue,
    getFormatter,
    dataP,
    getOptions,
    constructParser,
    updateConstructParser,
    escapeRegExp,
    getDecimalExpression,
    getGroupingExpression,
    getMinusSignExpression,
    getCurrencyExpression,
    getPrefixExpression,
    getSuffixExpression,
    formatValue,
    parseValue,
    repeat,
    spin,
    onUpButtonMouseDown,
    onUpButtonMouseUp,
    onUpButtonMouseLeave,
    onUpButtonKeyUp,
    onUpButtonKeyDown,
    onDownButtonMouseDown,
    onDownButtonMouseUp,
    onDownButtonMouseLeave,
    onDownButtonKeyUp,
    onDownButtonKeyDown,
    onUserInput,
    onInputKeyDown,
    onInputKeyPress,
    onPaste,
    onCut,
    onClearClick,
    allowMinusSign,
    isMinusSign,
    isDecimalSign,
    isDecimalMode,
    getDecimalCharIndexes,
    getCharIndexes,
    insert,
    insertText,
    deleteRange,
    initCursor,
    onInputClick,
    isNumeralChar,
    resetRegex,
    updateValue,
    handleOnInput,
    isValueChanged,
    validateValue,
    updateInput,
    concatValues,
    getDecimalLength,
    roundValue,
    fitValue,
    toModelValue,
    updateModel,
    onInputFocus,
    onInputBlur,
    clearTimer,
    maxBoundry,
    minBoundry,
    $fields
});

watch(
    () => $state.d_value,
    (newValue) => {
        // @deprecated since v4.2.0
        $state.d_modelValue = newValue;

        if ($refs.clearIcon?.$el?.style) {
            $refs.clearIcon.$el.style.display = isEmpty(newValue) ? 'none' : 'block';
        }
    },
    { immediate: true }
);
watch(() => [props.locale, getOptions(), props.suffix, props.prefix], updateConstructParser);

finishSetup();

runSetupHook(() => {
    constructParser();
}, 'c');
onMounted(() => {
    if ($refs.clearIcon?.$el?.style) {
        $refs.clearIcon.$el.style.display = !$filled.value ? 'none' : 'block';
    }
});

defineExpose({ getFormatter });
</script>
