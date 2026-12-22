<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <ul
            ref="container"
            :class="cx('input')"
            tabindex="-1"
            role="listbox"
            aria-orientation="horizontal"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :aria-activedescendant="focused ? focusedOptionId : undefined"
            @click="onWrapperClick()"
            @focus="onContainerFocus"
            @blur="onContainerBlur"
            @keydown="onContainerKeyDown"
            v-bind="ptm('input')"
        >
            <li
                v-for="(val, i) of modelValue"
                :key="`${i}_${val}`"
                :id="$id + '_inputchips_item_' + i"
                role="option"
                :class="cx('chipItem', { index: i })"
                :aria-label="val"
                :aria-selected="true"
                :aria-setsize="modelValue.length"
                :aria-posinset="i + 1"
                v-bind="ptm('chipItem')"
                :data-p-focused="focusedIndex === i"
            >
                <slot name="chip" :class="cx('pcChip')" :index="i" :value="val" :removeCallback="(event) => removeOption(event, i)">
                    <!-- TODO: removetokenicon and removeTokenIcon  deprecated since v4.0. Use chipicon slot and chipIcon prop-->
                    <Chip :class="cx('pcChip')" :label="val" :removeIcon="chipIcon || removeTokenIcon" removable :unstyled="unstyled" @remove="removeItem($event, i)" :pt="ptm('pcChip')">
                        <template #removeicon>
                            <slot :name="$slots.chipicon ? 'chipicon' : 'removetokenicon'" :class="cx('chipIcon')" :index="i" :removeCallback="(event) => removeItem(event, i)" />
                        </template>
                    </Chip>
                </slot>
            </li>
            <li :class="cx('inputItem')" role="option" v-bind="ptm('inputItem')">
                <input
                    ref="input"
                    :id="inputId"
                    type="text"
                    :class="inputClass"
                    :style="inputStyle"
                    :disabled="disabled || maxedOut"
                    :placeholder="placeholder"
                    :aria-invalid="invalid || undefined"
                    @focus="onFocus($event)"
                    @blur="onBlur($event)"
                    @input="onInput"
                    @keydown="onKeyDown($event)"
                    @paste="onPaste($event)"
                    v-bind="{ ...inputProps, ...ptm('inputItemField') }"
                />
            </li>
        </ul>
    </div>
</template>

<script setup>
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import Chip from 'openvue/chip';
import InputChipsStyle from 'openvue/inputchips/style';
import { computed, onMounted, reactive, toRefs } from 'vue';
import { inputChipsProps, inputChipsEmits } from './BaseInputChips.js';

defineOptions({ name: 'InputChips', inheritAttrs: false, components: { Chip } });

const props = defineProps(inputChipsProps);
const $state = reactive({});
const emit = defineEmits(inputChipsEmits);
const { cx, ptm, ptmi, $id, finishSetup } = useComponent({ name: 'InputChips', props, state: $state, style: InputChipsStyle, provides: ['$pcInputChips'] });
Object.assign($state, {
    inputValue: null,
    focused: false,
    focusedIndex: null
});
const { inputValue, focused, focusedIndex } = toRefs($state);
const $refs = useTemplateRefs(['container', 'input']);

const maxedOut = computed(() => {
    return props.max && props.modelValue && props.max === props.modelValue.length;
});
const focusedOptionId = computed(() => {
    return $state.focusedIndex !== null ? `${$id.value}_inputchips_item_${$state.focusedIndex}` : null;
});

function onWrapperClick() {
    $refs.input.focus();
}

function onInput(event) {
    $state.inputValue = event.target.value;
    $state.focusedIndex = null;
}

function onFocus(event) {
    $state.focused = true;
    $state.focusedIndex = null;
    emit('focus', event);
}

function onBlur(event) {
    $state.focused = false;
    $state.focusedIndex = null;

    if (props.addOnBlur) {
        addItem(event, event.target.value, false);
    }

    emit('blur', event);
}

function onKeyDown(event) {
    const inputValue = event.target.value;

    switch (event.code) {
        case 'Backspace':
            if (inputValue.length === 0 && props.modelValue && props.modelValue.length > 0) {
                if ($state.focusedIndex !== null) {
                    removeItem(event, $state.focusedIndex);
                } else removeItem(event, props.modelValue.length - 1);
            }

            break;

        case 'Enter':
        case 'NumpadEnter':
            if (inputValue && inputValue.trim().length && !maxedOut.value) {
                addItem(event, inputValue, true);
            }

            break;

        case 'ArrowLeft':
            if (inputValue.length === 0 && props.modelValue && props.modelValue.length > 0) {
                $refs.container.focus();
            }

            break;

        case 'ArrowRight':
            event.stopPropagation();
            break;

        default:
            if (props.separator) {
                if (props.separator === event.key || event.key.match(props.separator)) {
                    addItem(event, inputValue, true);
                }
            }

            break;
    }
}

function onPaste(event) {
    if (props.separator) {
        let separator = props.separator.replace('\\n', '\n').replace('\\r', '\r').replace('\\t', '\t');
        let pastedData = (event.clipboardData || window['clipboardData']).getData('Text');

        if (pastedData) {
            let value = props.modelValue || [];
            let pastedValues = pastedData.split(separator);

            pastedValues = pastedValues.filter((val) => props.allowDuplicate || value.indexOf(val) === -1);
            value = [...value, ...pastedValues];
            updateModel(event, value, true);
        }
    }
}

function onContainerFocus() {
    $state.focused = true;
}

function onContainerBlur() {
    $state.focusedIndex = -1;
    $state.focused = false;
}

function onContainerKeyDown(event) {
    switch (event.code) {
        case 'ArrowLeft':
            onArrowLeftKeyOn(event);
            break;

        case 'ArrowRight':
            onArrowRightKeyOn(event);
            break;

        case 'Backspace':
            onBackspaceKeyOn(event);
            break;

        default:
            break;
    }
}

function onArrowLeftKeyOn() {
    if ($state.inputValue.length === 0 && props.modelValue && props.modelValue.length > 0) {
        $state.focusedIndex = $state.focusedIndex === null ? props.modelValue.length - 1 : $state.focusedIndex - 1;
        if ($state.focusedIndex < 0) $state.focusedIndex = 0;
    }
}

function onArrowRightKeyOn() {
    if ($state.inputValue.length === 0 && props.modelValue && props.modelValue.length > 0) {
        if ($state.focusedIndex === props.modelValue.length - 1) {
            $state.focusedIndex = null;
            $refs.input.focus();
        } else {
            $state.focusedIndex++;
        }
    }
}

function onBackspaceKeyOn(event) {
    if ($state.focusedIndex !== null) {
        removeItem(event, $state.focusedIndex);
    }
}

function updateModel(event, value, preventDefault) {
    emit('update:modelValue', value);
    emit('add', {
        originalEvent: event,
        value: value
    });
    $refs.input.value = '';
    $state.inputValue = '';

    setTimeout(() => {
        maxedOut.value && ($state.focused = false);
    }, 0);

    if (preventDefault) {
        event.preventDefault();
    }
}

function addItem(event, item, preventDefault) {
    if (item && item.trim().length) {
        let value = props.modelValue ? [...props.modelValue] : [];

        if (props.allowDuplicate || value.indexOf(item) === -1) {
            value.push(item);
            updateModel(event, value, preventDefault);

            return;
        }
    }

    if (preventDefault) {
        event.preventDefault();
    }
}

function removeItem(event, index) {
    if (props.disabled) {
        return;
    }

    let values = [...props.modelValue];
    const removedItem = values.splice(index, 1);

    $state.focusedIndex = null;
    $refs.input.focus();
    emit('update:modelValue', values);
    emit('remove', {
        originalEvent: event,
        value: removedItem
    });
}

finishSetup({ maxedOut, focusedOptionId, onWrapperClick, onInput, onFocus, onBlur, onKeyDown, onPaste, onContainerFocus, onContainerBlur, onContainerKeyDown, onArrowLeftKeyOn, onArrowRightKeyOn, onBackspaceKeyOn, updateModel, addItem, removeItem });

onMounted(() => {
    console.warn('Deprecated since v4. Use AutoComplete component instead with its typeahead property.');
});
</script>
