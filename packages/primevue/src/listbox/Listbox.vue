<template>
    <div :id="$id" :class="cx('root')" @focusout="onFocusout" :data-p="containerDataP" v-bind="ptmi('root')">
        <span
            ref="firstHiddenFocusableElement"
            role="presentation"
            aria-hidden="true"
            class="p-hidden-accessible p-hidden-focusable"
            :tabindex="!disabled ? tabindex : -1"
            @focus="onFirstHiddenFocus"
            v-bind="ptm('hiddenFirstFocusableEl')"
            :data-p-hidden-accessible="true"
            :data-p-hidden-focusable="true"
        ></span>
        <div v-if="$slots.header" :class="cx('header')" v-bind="ptm('header')">
            <slot name="header" :value="d_value" :options="visibleOptions"></slot>
        </div>
        <div v-if="filter" :class="cx('header')" v-bind="ptm('header')">
            <IconField :unstyled="unstyled" :pt="ptm('pcFilterContainer')">
                <InputText
                    v-model="filterValue"
                    type="text"
                    :class="cx('pcFilter')"
                    :placeholder="filterPlaceholder"
                    role="searchbox"
                    autocomplete="off"
                    :disabled="disabled"
                    :unstyled="unstyled"
                    :aria-owns="$id + '_list'"
                    :aria-activedescendant="focusedOptionId"
                    :tabindex="!disabled && !focused ? tabindex : -1"
                    @input="onFilterChange"
                    @keydown="onFilterKeyDown"
                    :pt="ptm('pcFilter')"
                />
                <InputIcon :unstyled="unstyled" :pt="ptm('pcFilterIconContainer')">
                    <slot name="filtericon">
                        <span v-if="filterIcon" :class="filterIcon" v-bind="ptm('filterIcon')" />
                        <SearchIcon v-else v-bind="ptm('filterIcon')" />
                    </slot>
                </InputIcon>
            </IconField>
            <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenFilterResult')" :data-p-hidden-accessible="true">
                {{ filterResultMessageText }}
            </span>
        </div>
        <div :class="cx('listContainer')" :style="[{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }, listStyle]" v-bind="ptm('listContainer')">
            <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :items="visibleOptions" :style="[{ height: scrollHeight }, listStyle]" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="ptm('virtualScroller')">
                <template v-slot:content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                    <ul
                        :ref="(el) => listRef(el, contentRef)"
                        :id="$id + '_list'"
                        :class="[cx('list'), styleClass]"
                        :style="contentStyle"
                        :tabindex="-1"
                        role="listbox"
                        :aria-multiselectable="multiple"
                        :aria-label="ariaLabel"
                        :aria-labelledby="ariaLabelledby"
                        :aria-activedescendant="focused ? focusedOptionId : undefined"
                        :aria-disabled="disabled"
                        @focus="onListFocus"
                        @blur="onListBlur"
                        @keydown="onListKeyDown"
                        v-bind="ptm('list')"
                    >
                        <template v-for="(option, i) of items" :key="getOptionRenderKey(option, getOptionIndex(i, getItemOptions))">
                            <li v-if="isOptionGroup(option)" :id="$id + '_' + getOptionIndex(i, getItemOptions)" :style="{ height: itemSize ? itemSize + 'px' : undefined }" :class="cx('optionGroup')" role="option" v-bind="ptm('optionGroup')">
                                <slot name="optiongroup" :option="option.optionGroup" :index="getOptionIndex(i, getItemOptions)">{{ getOptionGroupLabel(option.optionGroup) }}</slot>
                            </li>
                            <li
                                v-else
                                :id="$id + '_' + getOptionIndex(i, getItemOptions)"
                                v-ripple
                                :style="{ height: itemSize ? itemSize + 'px' : undefined }"
                                :class="cx('option', { option, index: i, getItemOptions })"
                                role="option"
                                :aria-label="getOptionLabel(option)"
                                :aria-selected="isSelected(option)"
                                :aria-disabled="isOptionDisabled(option)"
                                :aria-setsize="ariaSetSize"
                                :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                                @click="onOptionSelect($event, option, getOptionIndex(i, getItemOptions))"
                                @mousedown="onOptionMouseDown($event, getOptionIndex(i, getItemOptions))"
                                @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                                @touchend="onOptionTouchEnd()"
                                @dblclick="onOptionDblClick($event, option)"
                                v-bind="getPTOptions(option, getItemOptions, i, 'option')"
                                :data-p-selected="!checkmark && isSelected(option)"
                                :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                                :data-p-disabled="isOptionDisabled(option)"
                            >
                                <template v-if="checkmark">
                                    <CheckIcon v-if="isSelected(option)" :class="cx('optionCheckIcon')" v-bind="ptm('optionCheckIcon')" />
                                    <BlankIcon v-else :class="cx('optionBlankIcon')" v-bind="ptm('optionBlankIcon')" />
                                </template>
                                <slot name="option" :option="option" :selected="isSelected(option)" :index="getOptionIndex(i, getItemOptions)">{{ getOptionLabel(option) }}</slot>
                            </li>
                        </template>
                        <li v-if="filterValue && (!items || (items && items.length === 0))" :class="cx('emptyMessage')" role="option" v-bind="ptm('emptyMessage')">
                            <slot name="emptyfilter">{{ emptyFilterMessageText }}</slot>
                        </li>
                        <li v-else-if="!options || (options && options.length === 0)" :class="cx('emptyMessage')" role="option" v-bind="ptm('emptyMessage')">
                            <slot name="empty">{{ emptyMessageText }}</slot>
                        </li>
                    </ul>
                </template>
                <template v-if="$slots.loader" v-slot:loader="{ options }">
                    <slot name="loader" :options="options"></slot>
                </template>
            </VirtualScroller>
        </div>
        <slot name="footer" :value="d_value" :options="visibleOptions"></slot>
        <span v-if="!options || (options && options.length === 0)" role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenEmptyMessage')" :data-p-hidden-accessible="true">
            {{ emptyMessageText }}
        </span>
        <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenSelectedMessage')" :data-p-hidden-accessible="true">
            {{ selectedMessageText }}
        </span>
        <span
            ref="lastHiddenFocusableElement"
            role="presentation"
            aria-hidden="true"
            class="p-hidden-accessible p-hidden-focusable"
            :tabindex="!disabled ? tabindex : -1"
            @focus="onLastHiddenFocus"
            v-bind="ptm('hiddenLastFocusableEl')"
            :data-p-hidden-accessible="true"
            :data-p-hidden-focusable="true"
        ></span>
    </div>
</template>

<script>
function getValueSignature(value) {
    const type = value === null ? 'null' : typeof value;

    // Long strings are summarised by length and start, equal strings still get the same signature.
    if (type === 'string') return `s${value.length}:${value.slice(0, 16)}`;

    // Nested objects and functions only by type, so the signature stays cheap.
    if (type === 'object' || type === 'function') return type;

    return `${type}:${String(value)}`;
}

function getObjectSignature(object) {
    if (object instanceof Date) return 'date';

    if (object instanceof RegExp) return 'regexp';

    if (Array.isArray(object)) return `array:${Array.from({ length: object.length }, (_, index) => getValueSignature(object[index])).join(',')}`;

    return Object.keys(object)
        .sort()
        .map((key) => `${key}=${getValueSignature(object[key])}`)
        .join(',');
}
</script>

<script setup>
import { cn } from '@openuxkit/utils';
import { findSingle, focus, getFirstFocusableElement, isElement } from '@openuxkit/utils/dom';
import { equals, findLastIndex, isNotEmpty, isPrintableCharacter, resolveFieldData } from '@openuxkit/utils/object';
import { FilterService } from '@openvue/core/api';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useEditableHolder } from '@openvue/core/useeditableholder';
import BlankIcon from '@openvue/icons/blank';
import CheckIcon from '@openvue/icons/check';
import SearchIcon from '@openvue/icons/search';
import IconField from 'openvue/iconfield';
import InputIcon from 'openvue/inputicon';
import InputText from 'openvue/inputtext';
import ListboxStyle from 'openvue/listbox/style';
import Ripple from 'openvue/ripple';
import VirtualScroller from 'openvue/virtualscroller';
import { computed, nextTick, onMounted, reactive, toRaw, toRef, toRefs, watch } from 'vue';
import { listboxProps, listboxEmits } from './BaseListbox.js';

defineOptions({ name: 'Listbox', inheritAttrs: false, components: { InputText, VirtualScroller, InputIcon, IconField, SearchIcon, CheckIcon, BlankIcon } });

const props = defineProps(listboxProps);
const $state = reactive({});
const emit = defineEmits(listboxEmits);
const $base = useComponent({ name: 'Listbox', props, state: $state, style: ListboxStyle, provides: ['$pcListbox'] });
const { cx, ptm, ptmi, $id, getPrimeVue, register, finishSetup } = $base;
const { $filled, $invalid, writeValue } = useEditableHolder($base, props, emit);
Object.assign($state, {
    filterValue: null,
    focused: false,
    focusedOptionIndex: -1
});
const { filterValue, focused, focusedOptionIndex } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['firstHiddenFocusableElement', 'lastHiddenFocusableElement']);
const $el = useRootElement();
const $fields = {
    list: undefined,
    virtualScroller: undefined,
    optionTouched: undefined,
    startRangeIndex: undefined,
    searchTimeout: undefined,
    searchValue: undefined
};
const vRipple = toPlatformDirective(Ripple);

const optionsListFlat = computed(() => {
    return $state.filterValue ? FilterService.filter(props.options, searchFields.value, $state.filterValue, props.filterMatchMode, props.filterLocale) : props.options;
});
const optionsListGroup = computed(() => {
    const filteredOptions = [];

    (props.options || []).forEach((optionGroup) => {
        const optionGroupChildren = getOptionGroupChildren(optionGroup) || [];
        const filteredChildren = $state.filterValue ? FilterService.filter(optionGroupChildren, searchFields.value, $state.filterValue, props.filterMatchMode, props.filterLocale) : optionGroupChildren;

        if (filteredChildren?.length) {
            filteredOptions.push({ optionGroup, group: true }, ...filteredChildren);
        }
    });

    return filteredOptions;
});
const visibleOptions = computed(() => {
    return props.optionGroupLabel ? optionsListGroup.value : optionsListFlat.value;
});
const hasSelectedOption = computed(() => {
    return isNotEmpty($state.d_value);
});
const equalityKey = computed(() => {
    return props.optionValue ? null : props.dataKey;
});
const usesCustomEquality = computed(() => {
    return !!props.selectionEquals;
});
const selectedKeys = computed(() => {
    return new Set(($state.d_value || []).map((value) => getSelectionKey(value)));
});
const selectedObjectsBySignature = computed(() => {
    const objects = new Map();

    ($state.d_value || []).forEach((value) => {
        if (!mayMatchEqualCopy(value)) return;

        const signature = getObjectSignature(value);

        objects.has(signature) ? objects.get(signature).push(value) : objects.set(signature, [value]);
    });

    return objects;
});
const searchFields = computed(() => {
    return props.filterFields || [props.optionLabel];
});
const filterResultMessageText = computed(() => {
    return isNotEmpty(visibleOptions.value) ? filterMessageText.value.replaceAll('{0}', visibleOptions.value.length) : emptyFilterMessageText.value;
});
const filterMessageText = computed(() => {
    return props.filterMessage || getPrimeVue().config.locale.searchMessage || '';
});
const emptyFilterMessageText = computed(() => {
    return props.emptyFilterMessage || getPrimeVue().config.locale.emptySearchMessage || getPrimeVue().config.locale.emptyFilterMessage || '';
});
const emptyMessageText = computed(() => {
    return props.emptyMessage || getPrimeVue().config.locale.emptyMessage || '';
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
const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? `${$id.value}_${$state.focusedOptionIndex}` : null;
});
const ariaSetSize = computed(() => {
    return visibleOptions.value.filter((option) => !isOptionGroup(option)).length;
});
const virtualScrollerDisabled = computed(() => {
    return !props.virtualScrollerOptions;
});
const containerDataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        disabled: props.disabled
    });
});

function getOptionIndex(index, fn) {
    return virtualScrollerDisabled.value ? index : fn && fn(index)['index'];
}

function getOptionLabel(option) {
    return props.optionLabel ? resolveFieldData(option, props.optionLabel) : typeof option === 'string' || typeof option === 'number' || typeof option === 'boolean' ? option : null;
}

function getOptionValue(option) {
    return props.optionValue ? resolveFieldData(option, props.optionValue) : option;
}

function getOptionRenderKey(option, index) {
    return (props.dataKey ? resolveFieldData(option, props.dataKey) : getOptionLabel(option)) + '_' + index;
}

function getPTOptions(option, itemOptions, index, key) {
    return ptm(key, {
        context: {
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

function onFirstHiddenFocus() {
    focus($fields.list);

    const firstFocusableEl = getFirstFocusableElement($el.value, ':not([data-p-hidden-focusable="true"])');

    $refs.lastHiddenFocusableElement.tabIndex = isElement(firstFocusableEl) ? undefined : -1;
    $refs.firstHiddenFocusableElement.tabIndex = -1;
}

function onLastHiddenFocus(event) {
    const relatedTarget = event.relatedTarget;

    if (relatedTarget === $fields.list) {
        const firstFocusableEl = getFirstFocusableElement($el.value, ':not([data-p-hidden-focusable="true"])');

        focus(firstFocusableEl);
        $refs.firstHiddenFocusableElement.tabIndex = undefined;
    } else {
        focus($refs.firstHiddenFocusableElement);
    }

    $refs.lastHiddenFocusableElement.tabIndex = -1;
}

function onFocusout(event) {
    if (!$el.value.contains(event.relatedTarget) && $refs.lastHiddenFocusableElement && $refs.firstHiddenFocusableElement) {
        $refs.lastHiddenFocusableElement.tabIndex = $refs.firstHiddenFocusableElement.tabIndex = undefined;
    }
}

function onListFocus(event) {
    $state.focused = true;
    $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : props.autoOptionFocus ? findFirstFocusedOptionIndex() : findSelectedOptionIndex();
    autoUpdateModel();
    scrollInView($state.focusedOptionIndex);
    emit('focus', event);
}

function onListBlur(event) {
    $state.focused = false;
    $state.focusedOptionIndex = $fields.startRangeIndex = -1;
    $fields.searchValue = '';
    emit('blur', event);
}

function onListKeyDown(event) {
    const metaKey = event.metaKey || event.ctrlKey;

    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event);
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
        case 'Space':
            onSpaceKey(event);
            break;

        case 'Tab':
            //NOOP
            break;

        case 'ShiftLeft':
        case 'ShiftRight':
            onShiftKey(event);
            break;

        default:
            if (props.multiple && event.code === 'KeyA' && metaKey) {
                const value = visibleOptions.value.filter((option) => isValidOption(option)).map((option) => getOptionValue(option));

                updateModel(event, value);

                event.preventDefault();
                break;
            }

            if (!metaKey && isPrintableCharacter(event.key)) {
                searchOptions(event, event.key);
                event.preventDefault();
            }

            break;
    }
}

function onOptionSelect(event, option, index = -1) {
    if (props.disabled || isOptionDisabled(option)) {
        return;
    }

    props.multiple ? onOptionSelectMultiple(event, option) : onOptionSelectSingle(event, option);
    $fields.optionTouched = false;
    index !== -1 && ($state.focusedOptionIndex = index);
}

function onOptionMouseDown(event, index) {
    changeFocusedOptionIndex(event, index);
}

function onOptionMouseMove(event, index) {
    if (props.focusOnHover && $state.focused) {
        changeFocusedOptionIndex(event, index);
    }
}

function onOptionTouchEnd() {
    if (props.disabled) {
        return;
    }

    $fields.optionTouched = true;
}

function onOptionDblClick(event, item) {
    emit('item-dblclick', {
        originalEvent: event,
        value: item
    });
    emit('option-dblclick', {
        originalEvent: event,
        value: item
    });
}

function onOptionSelectSingle(event, option) {
    let selected = isSelected(option);
    let valueChanged = false;
    let value = null;
    let metaSelection = $fields.optionTouched ? false : props.metaKeySelection;

    if (metaSelection) {
        let metaKey = event && (event.metaKey || event.ctrlKey);

        if (selected) {
            if (metaKey) {
                value = null;
                valueChanged = true;
            }
        } else {
            value = getOptionValue(option);
            valueChanged = true;
        }
    } else {
        value = selected ? null : getOptionValue(option);
        valueChanged = true;
    }

    if (valueChanged) {
        updateModel(event, value);
    }
}

function onOptionSelectMultiple(event, option) {
    let selected = isSelected(option);
    let value = null;
    let metaSelection = $fields.optionTouched ? false : props.metaKeySelection;

    if (metaSelection) {
        let metaKey = event.metaKey || event.ctrlKey;

        if (selected) {
            value = metaKey ? removeOption(option) : [getOptionValue(option)];
        } else {
            value = metaKey ? $state.d_value || [] : [];
            value = [...value, getOptionValue(option)];
        }
    } else {
        value = selected ? removeOption(option) : [...($state.d_value || []), getOptionValue(option)];
    }

    updateModel(event, value);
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
            .map((option) => getOptionValue(option));

        updateModel(event, value);
    }
}

function onFilterChange(event) {
    emit('filter', { originalEvent: event, value: event.target.value, filterValue: visibleOptions.value });
    $state.focusedOptionIndex = $fields.startRangeIndex = -1;
}

function onFilterKeyDown(event) {
    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event);
            break;

        case 'ArrowLeft':
        case 'ArrowRight':
            onArrowLeftKey(event, true);
            break;

        case 'Home':
            onHomeKey(event, true);
            break;

        case 'End':
            onEndKey(event, true);
            break;

        case 'Enter':
        case 'NumpadEnter':
            onEnterKey(event);
            break;

        case 'ShiftLeft':
        case 'ShiftRight':
            onShiftKey(event);
            break;

        default:
            break;
    }
}

function onArrowDownKey(event) {
    const optionIndex = $state.focusedOptionIndex !== -1 ? findNextOptionIndex($state.focusedOptionIndex) : findFirstFocusedOptionIndex();

    if (props.multiple && event.shiftKey) {
        onOptionSelectRange(event, $fields.startRangeIndex, optionIndex);
    }

    changeFocusedOptionIndex(event, optionIndex);
    event.preventDefault();
}

function onArrowUpKey(event) {
    const optionIndex = $state.focusedOptionIndex !== -1 ? findPrevOptionIndex($state.focusedOptionIndex) : findLastFocusedOptionIndex();

    if (props.multiple && event.shiftKey) {
        onOptionSelectRange(event, optionIndex, $fields.startRangeIndex);
    }

    changeFocusedOptionIndex(event, optionIndex);
    event.preventDefault();
}

function onArrowLeftKey(event, pressedInInputText = false) {
    pressedInInputText && ($state.focusedOptionIndex = -1);
}

function onHomeKey(event, pressedInInputText = false) {
    if (pressedInInputText) {
        const target = event.currentTarget;

        if (event.shiftKey) {
            target.setSelectionRange(0, event.target.selectionStart);
        } else {
            target.setSelectionRange(0, 0);
            $state.focusedOptionIndex = -1;
        }
    } else {
        let metaKey = event.metaKey || event.ctrlKey;
        let optionIndex = findFirstOptionIndex();

        if (props.multiple && event.shiftKey && metaKey) {
            onOptionSelectRange(event, optionIndex, $fields.startRangeIndex);
        }

        changeFocusedOptionIndex(event, optionIndex);
    }

    event.preventDefault();
}

function onEndKey(event, pressedInInputText = false) {
    if (pressedInInputText) {
        const target = event.currentTarget;

        if (event.shiftKey) {
            target.setSelectionRange(event.target.selectionStart, target.value.length);
        } else {
            const len = target.value.length;

            target.setSelectionRange(len, len);
            $state.focusedOptionIndex = -1;
        }
    } else {
        let metaKey = event.metaKey || event.ctrlKey;
        let optionIndex = findLastOptionIndex();

        if (props.multiple && event.shiftKey && metaKey) {
            onOptionSelectRange(event, $fields.startRangeIndex, optionIndex);
        }

        changeFocusedOptionIndex(event, optionIndex);
    }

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
    if ($state.focusedOptionIndex !== -1) {
        if (props.multiple && event.shiftKey) onOptionSelectRange(event, $state.focusedOptionIndex);
        else onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
    }
}

function onSpaceKey(event) {
    event.preventDefault();
    onEnterKey(event);
}

function onShiftKey() {
    $fields.startRangeIndex = $state.focusedOptionIndex;
}

function isOptionMatched(option) {
    return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale).startsWith($fields.searchValue.toLocaleLowerCase(props.filterLocale));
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

    if (usesCustomEquality.value) return ($state.d_value || []).some((value) => isEquals(value, optionValue));

    if (!mayMatchEqualCopy(optionValue)) return false;

    // Without an equalityKey, objects are compared by deep equality, and an equal copy of the option has a
    // different key. Equal objects share a signature, so only the selected objects with the option's
    // signature need to be compared.
    const candidates = selectedObjectsBySignature.value.get(getObjectSignature(optionValue));

    return !!candidates && candidates.some((value) => isEquals(value, optionValue));
}

function mayMatchEqualCopy(value) {
    return !equalityKey.value && typeof value === 'object' && value !== null;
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
    if ($filled.value) {
        if (props.multiple) {
            // Index the options by selection key once, so each selected value is found without scanning every option.
            // The first option wins for a repeated key, the same option findIndex would return.
            const optionIndexes = usesCustomEquality.value ? null : new Map();

            if (optionIndexes) {
                visibleOptions.value.forEach((option, index) => {
                    if (!isValidOption(option)) return;

                    const key = getSelectionKey(getOptionValue(option));

                    !optionIndexes.has(key) && optionIndexes.set(key, index);
                });
            }

            // Option indexes by signature, built only once a selected object has no option with its key.
            let optionIndexesBySignature = null;

            // Newest selected value first.
            for (let index = $state.d_value.length - 1; index >= 0; index--) {
                const value = $state.d_value[index];
                const matchedOptionIndex = optionIndexes?.get(getSelectionKey(value));

                if (matchedOptionIndex !== undefined) return matchedOptionIndex;

                if (usesCustomEquality.value) {
                    const copyIndex = visibleOptions.value.findIndex((option) => isValidOption(option) && isEquals(value, getOptionValue(option)));

                    if (copyIndex > -1) return copyIndex;
                } else if (mayMatchEqualCopy(value)) {
                    if (!optionIndexesBySignature) {
                        optionIndexesBySignature = new Map();

                        visibleOptions.value.forEach((option, optionIndex) => {
                            const optionValue = getOptionValue(option);

                            if (!isValidOption(option) || !mayMatchEqualCopy(optionValue)) return;

                            const signature = getObjectSignature(optionValue);

                            optionIndexesBySignature.has(signature) ? optionIndexesBySignature.get(signature).push(optionIndex) : optionIndexesBySignature.set(signature, [optionIndex]);
                        });
                    }

                    // The indexes are in option order, so this is the option findIndex would return.
                    const copyIndex = (optionIndexesBySignature.get(getObjectSignature(value)) || []).find((optionIndex) => isEquals(value, getOptionValue(visibleOptions.value[optionIndex])));

                    if (copyIndex !== undefined) return copyIndex;
                }
            }
        } else {
            return visibleOptions.value.findIndex((option) => isValidSelectedOption(option));
        }
    }

    return -1;
}

function findFirstSelectedOptionIndex() {
    return $filled.value ? visibleOptions.value.findIndex((option) => isValidSelectedOption(option)) : -1;
}

function findLastSelectedOptionIndex() {
    return $filled.value ? findLastIndex(visibleOptions.value, (option) => isValidSelectedOption(option)) : -1;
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

function findFirstFocusedOptionIndex() {
    const selectedIndex = findFirstSelectedOptionIndex();

    return selectedIndex < 0 ? findFirstOptionIndex() : selectedIndex;
}

function findLastFocusedOptionIndex() {
    const selectedIndex = findLastSelectedOptionIndex();

    return selectedIndex < 0 ? findLastOptionIndex() : selectedIndex;
}

function searchOptions(event, char) {
    $fields.searchValue = ($fields.searchValue || '') + char;

    let optionIndex = -1;

    if (isNotEmpty($fields.searchValue)) {
        if ($state.focusedOptionIndex !== -1) {
            optionIndex = visibleOptions.value.slice($state.focusedOptionIndex).findIndex((option) => isOptionMatched(option));
            optionIndex = optionIndex === -1 ? visibleOptions.value.slice(0, $state.focusedOptionIndex).findIndex((option) => isOptionMatched(option)) : optionIndex + $state.focusedOptionIndex;
        } else {
            optionIndex = visibleOptions.value.findIndex((option) => isOptionMatched(option));
        }

        if (optionIndex === -1 && $state.focusedOptionIndex === -1) {
            optionIndex = findFirstFocusedOptionIndex();
        }

        if (optionIndex !== -1) {
            changeFocusedOptionIndex(event, optionIndex);
        }
    }

    if ($fields.searchTimeout) {
        clearTimeout($fields.searchTimeout);
    }

    $fields.searchTimeout = setTimeout(() => {
        $fields.searchValue = '';
        $fields.searchTimeout = null;
    }, 500);
}

function removeOption(option) {
    return $state.d_value.filter((val) => !isEquals(val, getOptionValue(option)));
}

function changeFocusedOptionIndex(event, index) {
    if ($state.focusedOptionIndex !== index) {
        $state.focusedOptionIndex = index;
        scrollInView();

        if (props.selectOnFocus && !props.multiple) {
            onOptionSelect(event, visibleOptions.value[index]);
        }
    }
}

function scrollInView(index = -1) {
    nextTick(() => {
        const id = index !== -1 ? `${$id.value}_${index}` : focusedOptionId.value;
        const element = findSingle($fields.list, `li[id="${id}"]`);

        if (element) {
            element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        } else if (!virtualScrollerDisabled.value) {
            $fields.virtualScroller && $fields.virtualScroller.scrollToIndex(index !== -1 ? index : $state.focusedOptionIndex);
        }
    });
}

function autoUpdateModel() {
    if (props.selectOnFocus && props.autoOptionFocus && !$filled.value && !props.multiple && $state.focused) {
        $state.focusedOptionIndex = findFirstFocusedOptionIndex();
        onOptionSelect(null, visibleOptions.value[$state.focusedOptionIndex]);
    }
}

function updateModel(event, value) {
    writeValue(value, event);
    emit('change', { originalEvent: event, value });
}

function listRef(el, contentRef) {
    $fields.list = el;
    contentRef && contentRef(el); // For VirtualScroller
}

function virtualScrollerRef(el) {
    $fields.virtualScroller = el;
}

register({
    optionsListFlat,
    optionsListGroup,
    visibleOptions,
    hasSelectedOption,
    equalityKey,
    usesCustomEquality,
    selectedKeys,
    selectedObjectsBySignature,
    searchFields,
    filterResultMessageText,
    filterMessageText,
    emptyFilterMessageText,
    emptyMessageText,
    selectionMessageText,
    emptySelectionMessageText,
    selectedMessageText,
    focusedOptionId,
    ariaSetSize,
    virtualScrollerDisabled,
    containerDataP,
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
    onFirstHiddenFocus,
    onLastHiddenFocus,
    onFocusout,
    onListFocus,
    onListBlur,
    onListKeyDown,
    onOptionSelect,
    onOptionMouseDown,
    onOptionMouseMove,
    onOptionTouchEnd,
    onOptionDblClick,
    onOptionSelectSingle,
    onOptionSelectMultiple,
    onOptionSelectRange,
    onFilterChange,
    onFilterKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onHomeKey,
    onEndKey,
    onPageUpKey,
    onPageDownKey,
    onEnterKey,
    onSpaceKey,
    onShiftKey,
    isOptionMatched,
    isValidOption,
    isValidSelectedOption,
    isEquals,
    getSelectionKey,
    isSelected,
    mayMatchEqualCopy,
    findFirstOptionIndex,
    findLastOptionIndex,
    findNextOptionIndex,
    findPrevOptionIndex,
    findSelectedOptionIndex,
    findFirstSelectedOptionIndex,
    findLastSelectedOptionIndex,
    findNextSelectedOptionIndex,
    findPrevSelectedOptionIndex,
    findNearestSelectedOptionIndex,
    findFirstFocusedOptionIndex,
    findLastFocusedOptionIndex,
    searchOptions,
    removeOption,
    changeFocusedOptionIndex,
    scrollInView,
    autoUpdateModel,
    updateModel,
    listRef,
    virtualScrollerRef,
    $fields
});

watch(
    () => props.options,
    () => {
        autoUpdateModel();
    }
);

finishSetup();

onMounted(() => {
    autoUpdateModel();
});
</script>
