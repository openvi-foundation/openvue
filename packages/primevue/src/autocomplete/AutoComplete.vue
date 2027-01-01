<template>
    <div ref="container" :class="cx('root')" :style="sx('root')" @click="onContainerClick" :data-p="containerDataP" v-bind="ptmi('root')">
        <InputText
            v-if="!multiple"
            ref="focusInput"
            :id="inputId"
            type="text"
            :name="$formName"
            :class="[cx('pcInputText'), inputClass]"
            :style="inputStyle"
            :defaultValue="inputValue"
            :placeholder="placeholder"
            :tabindex="!disabled ? tabindex : -1"
            :fluid="$fluid"
            :disabled="disabled"
            :size="size"
            :invalid="invalid"
            :variant="variant"
            autocomplete="off"
            role="combobox"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            aria-haspopup="listbox"
            aria-autocomplete="list"
            :aria-expanded="overlayVisible"
            :aria-controls="overlayVisible ? panelId : undefined"
            :aria-activedescendant="focused ? focusedOptionId : undefined"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeyDown"
            @input="onInput"
            @beforeinput="onBeforeInput"
            @change="onChange"
            :unstyled="unstyled"
            :data-p-has-dropdown="dropdown"
            :pt="ptm('pcInputText')"
        />
        <slot v-if="isClearIconVisible" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick">
            <TimesIcon :class="[cx('clearIcon')]" @click="onClearClick" v-bind="ptm('clearIcon')" />
        </slot>
        <ul
            v-if="multiple"
            ref="multiContainer"
            :class="cx('inputMultiple')"
            tabindex="-1"
            role="listbox"
            aria-orientation="horizontal"
            :aria-activedescendant="focused ? focusedMultipleOptionId : undefined"
            @focus="onMultipleContainerFocus"
            @blur="onMultipleContainerBlur"
            @keydown="onMultipleContainerKeyDown"
            :data-p-has-dropdown="dropdown"
            :data-p="inputMultipleDataP"
            v-bind="ptm('inputMultiple')"
        >
            <li
                v-for="(option, i) of d_value"
                :key="`${i}_${getOptionLabel(option)}`"
                :id="$id + '_multiple_option_' + i"
                :class="cx('chipItem', { i })"
                role="option"
                :aria-label="getOptionLabel(option)"
                :aria-selected="true"
                :aria-setsize="d_value.length"
                :aria-posinset="i + 1"
                v-bind="ptm('chipItem')"
            >
                <slot name="chip" :class="cx('pcChip')" :value="option" :index="i" :removeCallback="(event) => removeOption(event, i)" v-bind="ptm('pcChip')">
                    <!-- TODO: removetokenicon and removeTokenIcon  deprecated since v4.0. Use chipicon slot and chipIcon prop-->
                    <Chip
                        :class="cx('pcChip')"
                        :label="getOptionLabel(option)"
                        :removeIcon="chipIcon || removeTokenIcon"
                        removable
                        :unstyled="unstyled"
                        @remove="removeOption($event, i)"
                        :data-p-focused="focusedMultipleOptionIndex === i"
                        :pt="ptm('pcChip')"
                    >
                        <template #removeicon>
                            <slot :name="$slots.chipicon ? 'chipicon' : 'removetokenicon'" :class="cx('chipIcon')" :index="i" :removeCallback="(event) => removeOption(event, i)" />
                        </template>
                    </Chip>
                </slot>
            </li>
            <li :class="cx('inputChip')" role="option" v-bind="ptm('inputChip')">
                <input
                    ref="focusInput"
                    :id="inputId"
                    type="text"
                    :style="inputStyle"
                    :class="inputClass"
                    :placeholder="placeholder"
                    :tabindex="!disabled ? tabindex : -1"
                    :disabled="disabled"
                    autocomplete="off"
                    role="combobox"
                    :aria-label="ariaLabel"
                    :aria-labelledby="ariaLabelledby"
                    aria-haspopup="listbox"
                    aria-autocomplete="list"
                    :aria-expanded="overlayVisible"
                    :aria-controls="$id + '_list'"
                    :aria-activedescendant="focused ? focusedOptionId : undefined"
                    :aria-invalid="invalid || undefined"
                    @focus="onFocus"
                    @blur="onBlur"
                    @keydown="onKeyDown"
                    @input="onInput"
                    @beforeinput="onBeforeInput"
                    @change="onChange"
                    v-bind="ptm('input')"
                />
            </li>
        </ul>
        <slot v-if="searching || loading" :class="cx('loader')" :name="$slots.loader ? 'loader' : 'loadingicon'">
            <i v-if="loader || loadingIcon" :class="['pi-spin', cx('loader'), loader, loadingIcon]" aria-hidden="true" :data-p-has-dropdown="dropdown" v-bind="ptm('loader')" />
            <SpinnerIcon v-else-if="loading" :class="cx('loader')" spin aria-hidden="true" :data-p-has-dropdown="dropdown" v-bind="ptm('loader')" />
        </slot>
        <slot :name="$slots.dropdown ? 'dropdown' : 'dropdownbutton'" :toggleCallback="(event) => onDropdownClick(event)">
            <button
                v-if="dropdown"
                ref="dropdownButton"
                type="button"
                :class="[cx('dropdown'), dropdownClass]"
                :disabled="disabled"
                aria-haspopup="listbox"
                :aria-expanded="overlayVisible"
                :aria-controls="panelId"
                @click="onDropdownClick"
                v-bind="ptm('dropdown')"
            >
                <slot name="dropdownicon" :class="dropdownIcon">
                    <component :is="dropdownIcon ? 'span' : 'ChevronDownIcon'" :class="dropdownIcon" v-bind="ptm('dropdownIcon')" />
                </slot>
            </button>
        </slot>
        <span v-if="typeahead" role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenSearchResult')" :data-p-hidden-accessible="true">
            {{ searchResultMessageText }}
        </span>
        <Portal :appendTo="appendTo">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="ptm('transition')">
                <div
                    v-if="overlayVisible"
                    :ref="overlayRef"
                    :id="panelId"
                    :class="[cx('overlay'), panelClass, overlayClass]"
                    :style="{ ...panelStyle, ...overlayStyle }"
                    @click="onOverlayClick"
                    @keydown="onOverlayKeyDown"
                    :data-p="overlayDataP"
                    v-bind="ptm('overlay')"
                >
                    <slot name="header" :value="d_value" :suggestions="visibleOptions"></slot>
                    <div :class="cx('listContainer')" :style="{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }" v-bind="ptm('listContainer')">
                        <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :style="{ height: scrollHeight }" :items="visibleOptions" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="ptm('virtualScroller')">
                            <template v-slot:content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                                <ul :ref="(el) => listRef(el, contentRef)" :id="$id + '_list'" :class="[cx('list'), styleClass]" :style="contentStyle" role="listbox" :aria-label="listAriaLabel" v-bind="ptm('list')">
                                    <template v-for="(option, i) of items" :key="getOptionRenderKey(option, getOptionIndex(i, getItemOptions))">
                                        <li
                                            v-if="isOptionGroup(option)"
                                            :id="$id + '_' + getOptionIndex(i, getItemOptions)"
                                            :style="{ height: itemSize ? itemSize + 'px' : undefined }"
                                            :class="cx('optionGroup')"
                                            role="option"
                                            v-bind="ptm('optionGroup')"
                                        >
                                            <slot name="optiongroup" :option="option.optionGroup" :index="getOptionIndex(i, getItemOptions)">{{ getOptionGroupLabel(option.optionGroup) }}</slot>
                                        </li>
                                        <li
                                            v-else
                                            :id="$id + '_' + getOptionIndex(i, getItemOptions)"
                                            v-ripple
                                            :style="{ height: itemSize ? itemSize + 'px' : undefined }"
                                            :class="cx('option', { option, i, getItemOptions })"
                                            role="option"
                                            :aria-label="getOptionLabel(option)"
                                            :aria-selected="isSelected(option)"
                                            :aria-disabled="isOptionDisabled(option)"
                                            :aria-setsize="ariaSetSize"
                                            :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                                            @mousedown.prevent
                                            @click="onOptionSelect($event, option)"
                                            @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                                            :data-p-selected="isSelected(option)"
                                            :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                                            :data-p-disabled="isOptionDisabled(option)"
                                            v-bind="getPTOptions(option, getItemOptions, i, 'option')"
                                        >
                                            <slot name="option" :option="option" :index="getOptionIndex(i, getItemOptions)">{{ getOptionLabel(option) }}</slot>
                                        </li>
                                    </template>
                                    <li v-if="showEmptyMessage && (!items || (items && items.length === 0))" :class="cx('emptyMessage')" role="option" v-bind="ptm('emptyMessage')">
                                        <slot name="empty">{{ searchResultMessageText }}</slot>
                                    </li>
                                </ul>
                            </template>
                            <template v-if="$slots.loader" v-slot:loader="{ options }">
                                <slot name="loader" :options="options"></slot>
                            </template>
                        </VirtualScroller>
                    </div>
                    <slot name="footer" :value="d_value" :suggestions="visibleOptions"></slot>
                    <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenSelectedMessage')" :data-p-hidden-accessible="true">
                        {{ selectedMessageText }}
                    </span>
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { absolutePosition, addStyle, findSingle, focus, getOuterWidth, isTouchDevice, relativePosition } from '@openuxkit/utils/dom';
import { equals, findLastIndex, isEmpty, isNotEmpty, resolveFieldData } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import SpinnerIcon from '@openvue/icons/spinner';
import TimesIcon from '@openvue/icons/times';
import AutoCompleteStyle from 'openvue/autocomplete/style';
import Chip from 'openvue/chip';
import InputText from 'openvue/inputtext';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import Ripple from 'openvue/ripple';
import VirtualScroller from 'openvue/virtualscroller';
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, reactive, toRaw, toRef, toRefs, watch } from 'vue';
import { autoCompleteProps, autoCompleteEmits } from './BaseAutoComplete.js';

defineOptions({ name: 'AutoComplete', inheritAttrs: false, components: { InputText, VirtualScroller, Portal, Chip, ChevronDownIcon, SpinnerIcon, TimesIcon } });

const props = defineProps(autoCompleteProps);
const $state = reactive({});
const emit = defineEmits(autoCompleteEmits);
const $base = useComponent({ name: 'AutoComplete', props, state: $state, style: AutoCompleteStyle, provides: ['$pcAutoComplete'] });
const { cx, ptm, ptmi, sx, $id, $attrSelector, getPrimeVue, register, finishSetup } = $base;
const { formField, $formName, $filled, $invalid, writeValue, $variant, $fluid } = useInput($base, props, emit, null);
Object.assign($state, {
    clicked: false,
    focused: false,
    focusedOptionIndex: -1,
    focusedMultipleOptionIndex: -1,
    overlayVisible: false,
    searching: false
});
const { clicked, focused, focusedOptionIndex, focusedMultipleOptionIndex, overlayVisible, searching } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['container', 'focusInput', 'multiContainer', 'dropdownButton']);
const $el = useRootElement();
const $fields = {
    outsideClickListener: undefined,
    resizeListener: undefined,
    scrollHandler: undefined,
    overlay: undefined,
    virtualScroller: undefined,
    searchTimeout: undefined,
    dirty: undefined,
    startRangeIndex: undefined,
    textBeforeInput: undefined,
    list: undefined
};
const vRipple = toPlatformDirective(Ripple);

const visibleOptions = computed(() => {
    return props.optionGroupLabel ? flatOptions(props.suggestions) : props.suggestions || [];
});
const inputValue = computed(() => {
    if ($filled.value) {
        if (typeof $state.d_value === 'object') {
            const label = getOptionLabel($state.d_value);

            return label != null ? label : $state.d_value;
        } else {
            return $state.d_value;
        }
    } else {
        return '';
    }
});
const hasSelectedOption = computed(() => {
    return $filled.value;
});
const equalityKey = computed(() => {
    // @todo: The 'optionValue' properties can be added.
    return props.dataKey;
});
const usesCustomEquality = computed(() => {
    return !!props.selectionEquals;
});
const selectedKeys = computed(() => {
    return new Set(($state.d_value || []).map((value) => getSelectionKey(value)));
});
const searchResultMessageText = computed(() => {
    return isNotEmpty(visibleOptions.value) && $state.overlayVisible ? searchMessageText.value.replaceAll('{0}', visibleOptions.value.length) : emptySearchMessageText.value;
});
const searchMessageText = computed(() => {
    return props.searchMessage || getPrimeVue().config.locale.searchMessage || '';
});
const emptySearchMessageText = computed(() => {
    return props.emptySearchMessage || getPrimeVue().config.locale.emptySearchMessage || '';
});
const selectionMessageText = computed(() => {
    return props.selectionMessage || getPrimeVue().config.locale.selectionMessage || '';
});
const emptySelectionMessageText = computed(() => {
    return props.emptySelectionMessage || getPrimeVue().config.locale.emptySelectionMessage || '';
});
const selectedMessageText = computed(() => {
    return $filled.value ? selectionMessageText.value.replaceAll('{0}', props.multiple ? $state.d_value.length : '1') : emptySelectionMessageText.value;
});
const listAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.listLabel : undefined;
});
const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? `${$id.value}_${$state.focusedOptionIndex}` : null;
});
const focusedMultipleOptionId = computed(() => {
    return $state.focusedMultipleOptionIndex !== -1 ? `${$id.value}_multiple_option_${$state.focusedMultipleOptionIndex}` : null;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $filled.value && !props.disabled && !props.loading;
});
const ariaSetSize = computed(() => {
    return visibleOptions.value.filter((option) => !isOptionGroup(option)).length;
});
const virtualScrollerDisabled = computed(() => {
    return !props.virtualScrollerOptions;
});
const panelId = computed(() => {
    return $id.value + '_panel';
});
const containerDataP = computed(() => {
    return cn({
        fluid: $fluid.value
    });
});
const overlayDataP = computed(() => {
    return cn({
        ['portal-' + props.appendTo]: 'portal-' + props.appendTo
    });
});
const inputMultipleDataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        disabled: props.disabled,
        focus: $state.focused,
        fluid: $fluid.value,
        filled: $variant.value === 'filled',
        empty: !$filled.value,
        [props.size]: props.size
    });
});

function getOptionIndex(index, fn) {
    return virtualScrollerDisabled.value ? index : fn && fn(index)['index'];
}

function getOptionLabel(option) {
    return props.optionLabel ? resolveFieldData(option, props.optionLabel) : option;
}

function getOptionValue(option) {
    return option; // TODO: The 'optionValue' properties can be added.
}

function getOptionRenderKey(option, index) {
    return (props.dataKey ? resolveFieldData(option, props.dataKey) : getOptionLabel(option)) + '_' + index;
}

function getPTOptions(option, itemOptions, index, key) {
    return ptm(key, {
        context: {
            option,
            index,
            selected: isSelected(option),
            focused: $state.focusedOptionIndex === getOptionIndex(index, itemOptions),
            disabled: isOptionDisabled(option)
        }
    });
}

function isOptionDisabled(option) {
    return props.optionDisabled ? resolveFieldData(option, props.optionDisabled) : false;
}

function isOptionGroup(option) {
    return props.optionGroupLabel && option.optionGroup && option.group;
}

function getOptionGroupLabel(optionGroup) {
    return resolveFieldData(optionGroup, props.optionGroupLabel);
}

function getOptionGroupChildren(optionGroup) {
    return resolveFieldData(optionGroup, props.optionGroupChildren);
}

function getAriaPosInset(index) {
    return (props.optionGroupLabel ? index - visibleOptions.value.slice(0, index).filter((option) => isOptionGroup(option)).length : index) + 1;
}

function show(isFocus) {
    emit('before-show');
    $fields.dirty = true;
    $state.overlayVisible = true;
    $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : props.autoOptionFocus ? findFirstFocusedOptionIndex() : -1;
    isFocus && focus(props.multiple ? $refs.focusInput : $refs.focusInput.$el);
}

function hide(isFocus) {
    const _hide = () => {
        emit('before-hide');
        $fields.dirty = isFocus;
        $state.overlayVisible = false;
        $state.clicked = false;
        $state.focusedOptionIndex = -1;

        isFocus && focus(props.multiple ? $refs.focusInput : $refs.focusInput?.$el);
    };

    setTimeout(() => {
        _hide();
    }, 0); // For ScreenReaders
}

function onFocus(event) {
    if (props.disabled) {
        // For ScreenReaders
        return;
    }

    if (!$fields.dirty && props.completeOnFocus) {
        search(event, event.target.value, 'focus');
    }

    $fields.dirty = true;
    $state.focused = true;

    if ($state.overlayVisible) {
        $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : $state.overlayVisible && props.autoOptionFocus ? findFirstFocusedOptionIndex() : -1;
        scrollInView($state.focusedOptionIndex);
    }

    emit('focus', event);
}

function onBlur(event) {
    $fields.dirty = false;
    $state.focused = false;
    $state.focusedOptionIndex = -1;
    emit('blur', event);
    formField.value.onBlur?.();
}

function onKeyDown(event) {
    if (props.disabled) {
        event.preventDefault();

        return;
    }

    // The key that commits an IME composition is not a command for the overlay yet.
    if (event.isComposing) {
        props.multiple && event.stopPropagation();

        return;
    }

    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event);
            break;

        case 'ArrowLeft':
            onArrowLeftKey(event);
            break;

        case 'ArrowRight':
            onArrowRightKey(event);
            break;

        case 'Home':
            onHomeKey(event);
            break;

        case 'End':
            onEndKey(event);
            break;

        case 'PageDown':
            onPageDownKey(event);
            break;

        case 'PageUp':
            onPageUpKey(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
            onEnterKey(event);
            break;

        case 'Space':
            onSpaceKey(event);
            break;

        case 'Escape':
            onEscapeKey(event);
            break;

        case 'Tab':
            onTabKey(event);
            break;

        case 'ShiftLeft':
        case 'ShiftRight':
            onShiftKey(event);
            break;

        case 'Backspace':
            onBackspaceKey(event);
            break;

        default:
            break;
    }

    $state.clicked = false;
}

function onBeforeInput(event) {
    $fields.textBeforeInput = event.target.value;
}

function onInput(event) {
    if (props.typeahead) {
        let query = event.target.value;
        const textBeforeInput = $fields.textBeforeInput;

        $fields.textBeforeInput = null;

        // Committing an IME composition, e.g. with an arrow key, fires input again with the same text.
        if (query === textBeforeInput) return;

        if ($fields.searchTimeout) {
            clearTimeout($fields.searchTimeout);
        }

        if (!props.multiple) {
            updateModel(event, query);
        }

        if (query.length === 0) {
            $state.searching = false;
            hide();
            emit('clear');
        } else {
            if (query.length >= props.minLength) {
                $state.focusedOptionIndex = -1;

                $fields.searchTimeout = setTimeout(() => {
                    search(event, query, 'input');
                }, props.delay);
            } else {
                $state.searching = false;
                hide();
            }
        }
    }
}

function onChange(event) {
    if (props.forceSelection) {
        let valid = false;

        // when forceSelection is on, prevent called twice onOptionSelect()
        if (visibleOptions.value && !props.multiple) {
            let value = props.multiple ? $refs.focusInput.value : $refs.focusInput?.$el?.value;
            const matchedValue = visibleOptions.value.find((option) => isOptionMatched(option, value || ''));

            if (matchedValue !== undefined) {
                valid = true;
                !isSelected(matchedValue) && onOptionSelect(event, matchedValue);
            }
        }

        if (!valid) {
            if (props.multiple) {
                $refs.focusInput.value = '';
            } else {
                const inputEl = $refs.focusInput?.$el;
                inputEl && (inputEl.value = '');
            }
            emit('clear');
            !props.multiple && updateModel(event, null);
        }
    }
}

function onMultipleContainerFocus() {
    if (props.disabled) {
        // For ScreenReaders
        return;
    }

    $state.focused = true;
}

function onMultipleContainerBlur() {
    $state.focusedMultipleOptionIndex = -1;
    $state.focused = false;
}

function onMultipleContainerKeyDown(event) {
    if (props.disabled) {
        event.preventDefault();

        return;
    }

    switch (event.code) {
        case 'ArrowLeft':
            onArrowLeftKeyOnMultiple(event);
            break;

        case 'ArrowRight':
            onArrowRightKeyOnMultiple(event);
            break;

        case 'Backspace':
            onBackspaceKeyOnMultiple(event);
            break;

        default:
            break;
    }
}

function onContainerClick(event) {
    $state.clicked = true;

    if (props.disabled || $state.searching || props.loading || isDropdownClicked(event)) {
        return;
    }

    if (!$fields.overlay || !$fields.overlay.contains(event.target)) {
        focus(props.multiple ? $refs.focusInput : $refs.focusInput.$el);
    }
}

function onDropdownClick(event) {
    let query = undefined;

    if ($state.overlayVisible) {
        hide(true);
    } else {
        let target = props.multiple ? $refs.focusInput : $refs.focusInput.$el;

        focus(target);
        query = target.value;

        if (props.dropdownMode === 'blank') search(event, '', 'dropdown');
        else if (props.dropdownMode === 'current') search(event, query, 'dropdown');
    }

    emit('dropdown-click', { originalEvent: event, query });
}

function onOptionSelect(event, option, isHide = true) {
    const value = getOptionValue(option);

    if (props.multiple) {
        $refs.focusInput.value = '';

        if (!isSelected(option)) {
            updateModel(event, [...($state.d_value || []), value]);
        }
    } else {
        updateModel(event, value);
    }

    emit('item-select', { originalEvent: event, value: option });
    emit('option-select', { originalEvent: event, value: option });

    isHide && hide(true);
}

function onOptionMouseMove(event, index) {
    if (props.focusOnHover) {
        changeFocusedOptionIndex(event, index);
    }
}

function onOptionSelectRange(event, start = -1, end = -1) {
    start === -1 && (start = findNearestSelectedOptionIndex(end, true));
    end === -1 && (end = findNearestSelectedOptionIndex(start));

    if (start !== -1 && end !== -1) {
        const rangeStart = Math.min(start, end);
        const rangeEnd = Math.max(start, end);
        const value = visibleOptions.value
            .slice(rangeStart, rangeEnd + 1)
            .filter((option) => isValidOption(option))
            .filter((option) => !isSelected(option))
            .map((option) => getOptionValue(option));

        updateModel(event, [...($state.d_value || []), ...value]);
    }
}

function onClearClick(event) {
    updateModel(event, null);
    emit('clear');
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $el.value
    });
}

function onOverlayKeyDown(event) {
    switch (event.code) {
        case 'Escape':
            onEscapeKey(event);
            break;

        default:
            break;
    }
}

function onArrowDownKey(event) {
    if (!$state.overlayVisible) {
        return;
    }

    const optionIndex = $state.focusedOptionIndex !== -1 ? findNextOptionIndex($state.focusedOptionIndex) : $state.clicked ? findFirstOptionIndex() : findFirstFocusedOptionIndex();

    if (props.multiple && event.shiftKey) {
        onOptionSelectRange(event, $fields.startRangeIndex, optionIndex);
    }

    changeFocusedOptionIndex(event, optionIndex);

    event.preventDefault();
}

function onArrowUpKey(event) {
    if (!$state.overlayVisible) {
        return;
    }

    if (event.altKey) {
        if ($state.focusedOptionIndex !== -1) {
            onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
        }

        $state.overlayVisible && hide();
        event.preventDefault();
    } else {
        const optionIndex = $state.focusedOptionIndex !== -1 ? findPrevOptionIndex($state.focusedOptionIndex) : $state.clicked ? findLastOptionIndex() : findLastFocusedOptionIndex();

        if (props.multiple && event.shiftKey) {
            onOptionSelectRange(event, optionIndex, $fields.startRangeIndex);
        }

        changeFocusedOptionIndex(event, optionIndex);

        event.preventDefault();
    }
}

function onArrowLeftKey(event) {
    const target = event.currentTarget;

    $state.focusedOptionIndex = -1;

    if (props.multiple) {
        if (isEmpty(target.value) && $filled.value) {
            focus($refs.multiContainer);
            $state.focusedMultipleOptionIndex = $state.d_value.length;
        } else {
            event.stopPropagation(); // To prevent onArrowLeftKeyOnMultiple method
        }
    }
}

function onArrowRightKey(event) {
    $state.focusedOptionIndex = -1;

    props.multiple && event.stopPropagation(); // To prevent onArrowRightKeyOnMultiple method
}

function onHomeKey(event) {
    const { currentTarget } = event;
    const len = currentTarget.value.length;
    const metaKey = event.metaKey || event.ctrlKey;
    const optionIndex = findFirstOptionIndex();

    if (props.multiple && event.shiftKey && metaKey) {
        onOptionSelectRange(event, optionIndex, $fields.startRangeIndex);
    }

    currentTarget.setSelectionRange(0, event.shiftKey ? len : 0);
    $state.focusedOptionIndex = -1;

    event.preventDefault();
}

function onEndKey(event) {
    const { currentTarget } = event;
    const len = currentTarget.value.length;
    const metaKey = event.metaKey || event.ctrlKey;
    const optionIndex = findLastOptionIndex();

    if (props.multiple && event.shiftKey && metaKey) {
        onOptionSelectRange(event, $fields.startRangeIndex, optionIndex);
    }

    currentTarget.setSelectionRange(event.shiftKey ? 0 : len, len);
    $state.focusedOptionIndex = -1;

    event.preventDefault();
}

function onPageUpKey(event) {
    scrollInView(0);
    event.preventDefault();
}

function onPageDownKey(event) {
    scrollInView(visibleOptions.value.length - 1);
    event.preventDefault();
}

function onEnterKey(event) {
    if (!props.typeahead) {
        if (props.multiple) {
            if (event.target.value.trim()) {
                updateModel(event, [...($state.d_value || []), event.target.value.trim()]);
                $refs.focusInput.value = '';
            }

            event.preventDefault();
        }
    } else {
        if (!$state.overlayVisible) {
            $state.focusedOptionIndex = -1; // reset
            onArrowDownKey(event);
        } else {
            if ($state.focusedOptionIndex !== -1) {
                if (props.multiple && event.shiftKey) {
                    onOptionSelectRange(event, $state.focusedOptionIndex);
                } else {
                    onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
                }

                event.preventDefault();
            }

            hide();
        }
    }
}

function onSpaceKey(event) {
    if (!props.autoOptionFocus && $state.focusedOptionIndex !== -1) {
        onEnterKey(event);
    }
}

function onEscapeKey(event) {
    $state.overlayVisible && hide(true);
    event.preventDefault();
}

function onTabKey(event) {
    if ($state.focusedOptionIndex !== -1) {
        onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
    }

    $state.overlayVisible && hide();
}

function onShiftKey() {
    $fields.startRangeIndex = $state.focusedOptionIndex;
}

function onBackspaceKey(event) {
    if (props.multiple) {
        if (isNotEmpty($state.d_value) && !$refs.focusInput.value) {
            const removedValue = $state.d_value[$state.d_value.length - 1];
            const newValue = $state.d_value.slice(0, -1);

            writeValue(newValue, event);
            emit('item-unselect', { originalEvent: event, value: removedValue });
            emit('option-unselect', { originalEvent: event, value: removedValue });
        }

        event.stopPropagation(); // To prevent onBackspaceKeyOnMultiple method
    }
}

function onArrowLeftKeyOnMultiple() {
    $state.focusedMultipleOptionIndex = $state.focusedMultipleOptionIndex < 1 ? 0 : $state.focusedMultipleOptionIndex - 1;
}

function onArrowRightKeyOnMultiple() {
    $state.focusedMultipleOptionIndex++;

    if ($state.focusedMultipleOptionIndex > $state.d_value.length - 1) {
        $state.focusedMultipleOptionIndex = -1;
        focus($refs.focusInput);
    }
}

function onBackspaceKeyOnMultiple(event) {
    if ($state.focusedMultipleOptionIndex !== -1) {
        removeOption(event, $state.focusedMultipleOptionIndex);
    }
}

function onOverlayEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);

    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();

    // Issue: #7508
    $attrSelector && el.setAttribute($attrSelector, '');

    OverlayRegistry.register(el, $el.value);
}

function onOverlayAfterEnter() {
    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();

    emit('show');
}

function onOverlayLeave(el) {
    el.style.pointerEvents = 'none';
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();
    OverlayRegistry.unregister(el);

    emit('hide');
    $fields.overlay = null;
}

function onOverlayAfterLeave(el) {
    ZIndex.clear(el);
}

function alignOverlay() {
    let target = props.multiple ? $refs.multiContainer : $refs.focusInput.$el;

    if (props.appendTo === 'self') {
        relativePosition($fields.overlay, target);
    } else {
        $fields.overlay.style.minWidth = getOuterWidth(target) + 'px';
        absolutePosition($fields.overlay, target);
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.overlayVisible && $fields.overlay && isOutsideClicked(event) && !OverlayRegistry.isInside(event, $fields.overlay) && !OverlayRegistry.hasNestedOverlay($fields.overlay)) {
                hide();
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
                hide();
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
                hide();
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

function isOutsideClicked(event) {
    return !$fields.overlay.contains(event.target) && !isInputClicked(event) && !isDropdownClicked(event);
}

function isInputClicked(event) {
    if (props.multiple) return event.target === $refs.multiContainer || $refs.multiContainer.contains(event.target);
    else return event.target === $refs.focusInput.$el;
}

function isDropdownClicked(event) {
    return $refs.dropdownButton ? event.target === $refs.dropdownButton || $refs.dropdownButton.contains(event.target) : false;
}

function isOptionMatched(option, value) {
    return isValidOption(option) && getOptionLabel(option)?.toLocaleLowerCase(props.searchLocale) === value.toLocaleLowerCase(props.searchLocale);
}

function isValidOption(option) {
    return isNotEmpty(option) && !(isOptionDisabled(option) || isOptionGroup(option));
}

function isValidSelectedOption(option) {
    return isValidOption(option) && isSelected(option);
}

function isEquals(value, optionValue) {
    if (props.selectionEquals && value == null) return false;

    return props.selectionEquals ? props.selectionEquals(value, optionValue) : equals(value, optionValue, equalityKey.value);
}

function getSelectionKey(value) {
    return equalityKey.value ? resolveFieldData(value, equalityKey.value) : toRaw(value);
}

function isSelected(option) {
    const optionValue = getOptionValue(option);

    if (!props.multiple) return isEquals($state.d_value, optionValue);

    if (!usesCustomEquality.value && selectedKeys.value.has(getSelectionKey(optionValue))) return true;

    // Without an equalityKey, objects are compared by deep equality. An equal copy of the suggestion, such as the
    // same item returned by a new search, has a different key, so it can only be found by comparing against each
    // selected value. A custom comparator also requires a scan.
    const mayMatchEqualCopy = usesCustomEquality.value || (!equalityKey.value && typeof optionValue === 'object' && optionValue !== null);

    return mayMatchEqualCopy && ($state.d_value || []).some((value) => isEquals(value, optionValue));
}

function findFirstOptionIndex() {
    return visibleOptions.value.findIndex((option) => isValidOption(option));
}

function findLastOptionIndex() {
    return findLastIndex(visibleOptions.value, (option) => isValidOption(option));
}

function findNextOptionIndex(index) {
    const matchedOptionIndex = index < visibleOptions.value.length - 1 ? visibleOptions.value.slice(index + 1).findIndex((option) => isValidOption(option)) : -1;

    return matchedOptionIndex > -1 ? matchedOptionIndex + index + 1 : index;
}

function findPrevOptionIndex(index) {
    const matchedOptionIndex = index > 0 ? findLastIndex(visibleOptions.value.slice(0, index), (option) => isValidOption(option)) : -1;

    return matchedOptionIndex > -1 ? matchedOptionIndex : index;
}

function findSelectedOptionIndex() {
    return $filled.value ? visibleOptions.value.findIndex((option) => isValidSelectedOption(option)) : -1;
}

function findFirstFocusedOptionIndex() {
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findFirstOptionIndex() : selectedIndex;
}

function findLastFocusedOptionIndex() {
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findLastOptionIndex() : selectedIndex;
}

function search(event, query, source) {
    //allow empty string but not undefined or null
    if (query === undefined || query === null) {
        return;
    }

    //do not search blank values on input change
    if (source === 'input' && query.trim().length === 0) {
        return;
    }

    $state.searching = true;
    emit('complete', { originalEvent: event, query });
}

function removeOption(event, index) {
    const removedOption = $state.d_value[index];
    const value = $state.d_value.filter((_, i) => i !== index).map((option) => getOptionValue(option));

    updateModel(event, value);
    emit('item-unselect', { originalEvent: event, value: removedOption });
    emit('option-unselect', { originalEvent: event, value: removedOption });
    $fields.dirty = true;
    focus(props.multiple ? $refs.focusInput : $refs.focusInput.$el);
}

function changeFocusedOptionIndex(event, index) {
    if ($state.focusedOptionIndex !== index) {
        $state.focusedOptionIndex = index;
        scrollInView();

        if (props.selectOnFocus) {
            onOptionSelect(event, visibleOptions.value[index], false);
        }
    }
}

function scrollInView(index = -1) {
    nextTick(() => {
        const id = index !== -1 ? `${$id.value}_${index}` : focusedOptionId.value;
        const element = findSingle($fields.list, `li[id="${id}"]`);

        if (element) {
            element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
        } else if (!virtualScrollerDisabled.value) {
            $fields.virtualScroller && $fields.virtualScroller.scrollToIndex(index !== -1 ? index : $state.focusedOptionIndex);
        }
    });
}

function autoUpdateModel() {
    if (props.selectOnFocus && props.autoOptionFocus && !$filled.value) {
        $state.focusedOptionIndex = findFirstFocusedOptionIndex();
        onOptionSelect(null, visibleOptions.value[$state.focusedOptionIndex], false);
    }
}

function updateModel(event, value) {
    writeValue(value, event);
    emit('change', { originalEvent: event, value });
}

function flatOptions(options) {
    return (options || []).reduce((result, option, index) => {
        result.push({ optionGroup: option, group: true, index });

        const optionGroupChildren = getOptionGroupChildren(option);

        optionGroupChildren && optionGroupChildren.forEach((o) => result.push(o));

        return result;
    }, []);
}

function overlayRef(el) {
    $fields.overlay = el;
}

function listRef(el, contentRef) {
    $fields.list = el;
    contentRef && contentRef(el); // For VirtualScroller
}

function virtualScrollerRef(el) {
    $fields.virtualScroller = el;
}

function findNextSelectedOptionIndex(index) {
    const matchedOptionIndex = $filled.value && index < visibleOptions.value.length - 1 ? visibleOptions.value.slice(index + 1).findIndex((option) => isValidSelectedOption(option)) : -1;

    return matchedOptionIndex > -1 ? matchedOptionIndex + index + 1 : -1;
}

function findPrevSelectedOptionIndex(index) {
    const matchedOptionIndex = $filled.value && index > 0 ? findLastIndex(visibleOptions.value.slice(0, index), (option) => isValidSelectedOption(option)) : -1;

    return matchedOptionIndex > -1 ? matchedOptionIndex : -1;
}

function findNearestSelectedOptionIndex(index, firstCheckUp = false) {
    let matchedOptionIndex = -1;

    if ($filled.value) {
        if (firstCheckUp) {
            matchedOptionIndex = findPrevSelectedOptionIndex(index);
            matchedOptionIndex = matchedOptionIndex === -1 ? findNextSelectedOptionIndex(index) : matchedOptionIndex;
        } else {
            matchedOptionIndex = findNextSelectedOptionIndex(index);
            matchedOptionIndex = matchedOptionIndex === -1 ? findPrevSelectedOptionIndex(index) : matchedOptionIndex;
        }
    }

    return matchedOptionIndex > -1 ? matchedOptionIndex : index;
}

register({
    visibleOptions,
    inputValue,
    hasSelectedOption,
    equalityKey,
    usesCustomEquality,
    selectedKeys,
    searchResultMessageText,
    searchMessageText,
    emptySearchMessageText,
    selectionMessageText,
    emptySelectionMessageText,
    selectedMessageText,
    listAriaLabel,
    focusedOptionId,
    focusedMultipleOptionId,
    isClearIconVisible,
    ariaSetSize,
    virtualScrollerDisabled,
    panelId,
    containerDataP,
    overlayDataP,
    inputMultipleDataP,
    getOptionIndex,
    getOptionLabel,
    getOptionValue,
    getOptionRenderKey,
    getPTOptions,
    isOptionDisabled,
    isOptionGroup,
    getOptionGroupLabel,
    getOptionGroupChildren,
    getAriaPosInset,
    show,
    hide,
    onFocus,
    onBlur,
    onKeyDown,
    onBeforeInput,
    onInput,
    onChange,
    onMultipleContainerFocus,
    onMultipleContainerBlur,
    onMultipleContainerKeyDown,
    onContainerClick,
    onDropdownClick,
    onOptionSelect,
    onOptionMouseMove,
    onOptionSelectRange,
    onClearClick,
    onOverlayClick,
    onOverlayKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onArrowRightKey,
    onHomeKey,
    onEndKey,
    onPageUpKey,
    onPageDownKey,
    onEnterKey,
    onSpaceKey,
    onEscapeKey,
    onTabKey,
    onShiftKey,
    onBackspaceKey,
    onArrowLeftKeyOnMultiple,
    onArrowRightKeyOnMultiple,
    onBackspaceKeyOnMultiple,
    onOverlayEnter,
    onOverlayAfterEnter,
    onOverlayLeave,
    onOverlayAfterLeave,
    alignOverlay,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    isOutsideClicked,
    isInputClicked,
    isDropdownClicked,
    isOptionMatched,
    isValidOption,
    isValidSelectedOption,
    isEquals,
    getSelectionKey,
    isSelected,
    findFirstOptionIndex,
    findLastOptionIndex,
    findNextOptionIndex,
    findPrevOptionIndex,
    findSelectedOptionIndex,
    findFirstFocusedOptionIndex,
    findLastFocusedOptionIndex,
    search,
    removeOption,
    changeFocusedOptionIndex,
    scrollInView,
    autoUpdateModel,
    updateModel,
    flatOptions,
    overlayRef,
    listRef,
    virtualScrollerRef,
    findNextSelectedOptionIndex,
    findPrevSelectedOptionIndex,
    findNearestSelectedOptionIndex,
    $fields
});

watch(
    () => props.suggestions,
    () => {
        if ($state.searching) {
            show();
            $state.focusedOptionIndex = $state.overlayVisible && props.autoOptionFocus ? findFirstFocusedOptionIndex() : -1;
            $state.searching = false;
            !props.showEmptyMessage && visibleOptions.value.length === 0 && hide();
        }

        autoUpdateModel();
    }
);

finishSetup();

onMounted(() => {
    autoUpdateModel();
});
onUpdated(() => {
    if ($state.overlayVisible) {
        alignOverlay();
    }
});
onBeforeUnmount(() => {
    unbindOutsideClickListener();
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

defineExpose({ show, hide });
</script>
