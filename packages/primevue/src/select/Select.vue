<template>
    <div ref="container" :id="$id" :class="cx('root')" @click="onContainerClick" :data-p="containerDataP" v-bind="ptmi('root')">
        <input
            v-if="editable"
            ref="focusInput"
            :name="name"
            :id="labelId || inputId"
            type="text"
            :class="[cx('label'), inputClass, labelClass]"
            :style="[inputStyle, labelStyle]"
            :value="editableInputValue"
            :placeholder="placeholder"
            :tabindex="!disabled ? tabindex : -1"
            :disabled="disabled"
            autocomplete="off"
            role="combobox"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            aria-haspopup="listbox"
            :aria-expanded="overlayVisible"
            :aria-controls="overlayVisible ? $id + '_list' : undefined"
            :aria-activedescendant="focused ? focusedOptionId : undefined"
            :aria-invalid="invalid || undefined"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeyDown"
            @input="onEditableInput"
            :data-p="labelDataP"
            v-bind="ptm('label')"
        />
        <span
            v-else
            ref="focusInput"
            :name="name"
            :id="labelId || inputId"
            :class="[cx('label'), inputClass, labelClass]"
            :style="[inputStyle, labelStyle]"
            :tabindex="!disabled ? tabindex : -1"
            role="combobox"
            :aria-label="ariaLabel || (label === 'p-emptylabel' ? undefined : label)"
            :aria-labelledby="ariaLabelledby"
            aria-haspopup="listbox"
            :aria-expanded="overlayVisible"
            :aria-controls="$id + '_list'"
            :aria-activedescendant="focused ? focusedOptionId : undefined"
            :aria-invalid="invalid || undefined"
            :aria-disabled="disabled"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeyDown"
            :data-p="labelDataP"
            v-bind="ptm('label')"
        >
            <slot name="value" :value="d_value" :placeholder="placeholder">{{ label === 'p-emptylabel' ? '&nbsp;' : (label ?? 'empty') }}</slot>
        </span>
        <slot v-if="isClearIconVisible" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick">
            <component :is="clearIcon ? 'i' : 'TimesIcon'" ref="clearIcon" :class="[cx('clearIcon'), clearIcon]" @click="onClearClick" v-bind="ptm('clearIcon')" data-pc-section="clearicon" />
        </slot>
        <div :class="cx('dropdown')" v-bind="ptm('dropdown')">
            <slot v-if="loading" name="loadingicon" :class="cx('loadingIcon')">
                <span v-if="loadingIcon" :class="[cx('loadingIcon'), 'pi-spin', loadingIcon]" aria-hidden="true" v-bind="ptm('loadingIcon')" />
                <SpinnerIcon v-else :class="cx('loadingIcon')" spin aria-hidden="true" v-bind="ptm('loadingIcon')" />
            </slot>
            <slot v-else name="dropdownicon" :class="cx('dropdownIcon')">
                <component :is="dropdownIcon ? 'span' : 'ChevronDownIcon'" :class="[cx('dropdownIcon'), dropdownIcon]" aria-hidden="true" :data-p="dropdownIconDataP" v-bind="ptm('dropdownIcon')" />
            </slot>
        </div>
        <Portal :appendTo="appendTo">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="ptm('transition')">
                <div
                    v-if="overlayVisible"
                    :ref="overlayRef"
                    :class="[cx('overlay'), panelClass, overlayClass]"
                    :style="[panelStyle, overlayStyle]"
                    @click="onOverlayClick"
                    @mousedown="onOverlayMouseDown"
                    @keydown="onOverlayKeyDown"
                    :data-p="overlayDataP"
                    v-bind="ptm('overlay')"
                >
                    <span
                        ref="firstHiddenFocusableElementOnOverlay"
                        role="presentation"
                        aria-hidden="true"
                        class="p-hidden-accessible p-hidden-focusable"
                        :tabindex="0"
                        @focus="onFirstHiddenFocus"
                        v-bind="ptm('hiddenFirstFocusableEl')"
                        :data-p-hidden-accessible="true"
                        :data-p-hidden-focusable="true"
                    ></span>
                    <slot name="header" :value="d_value" :options="visibleOptions"></slot>
                    <div v-if="filter" :class="cx('header')" v-bind="ptm('header')">
                        <IconField :unstyled="unstyled" :pt="ptm('pcFilterContainer')">
                            <InputText
                                ref="filterInput"
                                type="text"
                                :value="filterValue"
                                @vue:mounted="onFilterUpdated"
                                @vue:updated="onFilterUpdated"
                                :class="cx('pcFilter')"
                                :placeholder="filterPlaceholder"
                                :variant="variant"
                                :unstyled="unstyled"
                                role="searchbox"
                                autocomplete="off"
                                :aria-owns="$id + '_list'"
                                :aria-activedescendant="focusedOptionId"
                                @keydown="onFilterKeyDown"
                                @blur="onFilterBlur"
                                @input="onFilterChange"
                                :pt="ptm('pcFilter')"
                                :formControl="{ novalidate: true }"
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
                    <div :class="cx('listContainer')" :style="{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }" v-bind="ptm('listContainer')">
                        <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :items="visibleOptions" :style="{ height: scrollHeight }" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="ptm('virtualScroller')">
                            <template v-slot:content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                                <ul :ref="(el) => listRef(el, contentRef)" :id="$id + '_list'" :class="[cx('list'), styleClass]" :style="contentStyle" role="listbox" v-bind="ptm('list')">
                                    <template v-for="(option, i) of items" :key="getOptionRenderKey(option, getOptionIndex(i, getItemOptions))">
                                        <li
                                            v-if="isOptionGroup(option)"
                                            :id="$id + '_' + getOptionIndex(i, getItemOptions)"
                                            :style="{ height: itemSize ? itemSize + 'px' : undefined }"
                                            :class="cx('optionGroup')"
                                            role="option"
                                            v-bind="ptm('optionGroup')"
                                        >
                                            <slot name="optiongroup" :option="option.optionGroup" :index="getOptionIndex(i, getItemOptions)">
                                                <span :class="cx('optionGroupLabel')" v-bind="ptm('optionGroupLabel')">{{ getOptionGroupLabel(option.optionGroup) }}</span>
                                            </slot>
                                        </li>
                                        <li
                                            v-else
                                            :id="$id + '_' + getOptionIndex(i, getItemOptions)"
                                            v-ripple
                                            :class="cx('option', { option, focusedOption: getOptionIndex(i, getItemOptions) })"
                                            :style="{ height: itemSize ? itemSize + 'px' : undefined }"
                                            role="option"
                                            :aria-label="getOptionLabel(option)"
                                            :aria-selected="isSelected(option)"
                                            :aria-disabled="isOptionDisabled(option)"
                                            :aria-setsize="ariaSetSize"
                                            :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                                            @mousedown="onOptionSelect($event, option)"
                                            @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                                            @click.stop
                                            :data-p-selected="!checkmark && isSelected(option)"
                                            :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                                            :data-p-disabled="isOptionDisabled(option)"
                                            v-bind="getPTItemOptions(option, getItemOptions, i, 'option')"
                                        >
                                            <template v-if="checkmark">
                                                <CheckIcon v-if="isSelected(option)" :class="cx('optionCheckIcon')" v-bind="ptm('optionCheckIcon')" />
                                                <BlankIcon v-else :class="cx('optionBlankIcon')" v-bind="ptm('optionBlankIcon')" />
                                            </template>
                                            <slot name="option" :option="option" :selected="isSelected(option)" :index="getOptionIndex(i, getItemOptions)">
                                                <span :class="cx('optionLabel')" v-bind="ptm('optionLabel')">{{ getOptionLabel(option) }}</span>
                                            </slot>
                                        </li>
                                    </template>
                                    <li v-if="filterValue && (!items || (items && items.length === 0))" :class="cx('emptyMessage')" role="option" v-bind="ptm('emptyMessage')" :data-p-hidden-accessible="true">
                                        <slot name="emptyfilter">{{ emptyFilterMessageText }}</slot>
                                    </li>
                                    <li v-else-if="!options || (options && options.length === 0)" :class="cx('emptyMessage')" role="option" v-bind="ptm('emptyMessage')" :data-p-hidden-accessible="true">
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
                        ref="lastHiddenFocusableElementOnOverlay"
                        role="presentation"
                        aria-hidden="true"
                        class="p-hidden-accessible p-hidden-focusable"
                        :tabindex="0"
                        @focus="onLastHiddenFocus"
                        v-bind="ptm('hiddenLastFocusableEl')"
                        :data-p-hidden-accessible="true"
                        :data-p-hidden-focusable="true"
                    ></span>
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { absolutePosition, addStyle, findSingle, focus, getFirstFocusableElement, getFocusableElements, getLastFocusableElement, getOuterWidth, isAndroid, isTouchDevice, isVisible, relativePosition } from '@openuxkit/utils/dom';
import { equals, findLastIndex, isNotEmpty, isPrintableCharacter, resolveFieldData } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { FilterService } from '@openvue/core/api';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import BlankIcon from '@openvue/icons/blank';
import CheckIcon from '@openvue/icons/check';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import SearchIcon from '@openvue/icons/search';
import SpinnerIcon from '@openvue/icons/spinner';
import TimesIcon from '@openvue/icons/times';
import IconField from 'openvue/iconfield';
import InputIcon from 'openvue/inputicon';
import InputText from 'openvue/inputtext';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import Ripple from 'openvue/ripple';
import SelectStyle from 'openvue/select/style';
import VirtualScroller from 'openvue/virtualscroller';
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, reactive, toRef, toRefs, watch } from 'vue';
import { selectProps, selectEmits } from './BaseSelect.js';

defineOptions({ name: 'Select', inheritAttrs: false, components: { InputText, VirtualScroller, Portal, InputIcon, IconField, TimesIcon, ChevronDownIcon, SpinnerIcon, SearchIcon, CheckIcon, BlankIcon } });

const props = defineProps(selectProps);
const $state = reactive({});
const emit = defineEmits(selectEmits);
const $base = useComponent({ name: 'Select', props, state: $state, style: SelectStyle, provides: ['$pcSelect'] });
const { cx, ptm, ptmi, $id, $attrSelector, $slots, getPrimeVue, register, finishSetup } = $base;
const { formField, $filled, $invalid, writeValue, $variant, $fluid } = useInput($base, props, emit);
Object.assign($state, {
    clicked: false,
    focused: false,
    focusedOptionIndex: -1,
    filterValue: null,
    overlayVisible: false,
    queryOrientation: null
});
const { clicked, focused, focusedOptionIndex, filterValue, overlayVisible, queryOrientation } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['container', 'focusInput', 'clearIcon', 'firstHiddenFocusableElementOnOverlay', 'filterInput', 'lastHiddenFocusableElementOnOverlay']);
const $el = useRootElement();
const $fields = {
    outsideClickListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    labelClickListener: undefined,
    matchMediaOrientationListener: undefined,
    overlay: undefined,
    list: undefined,
    virtualScroller: undefined,
    searchTimeout: undefined,
    searchValue: undefined,
    isModelValueChanged: undefined
};
const vRipple = toPlatformDirective(Ripple);

const visibleOptions = computed(() => {
    const options = props.optionGroupLabel ? flatOptions(props.options) : props.options || [];

    if ($state.filterValue) {
        const filteredOptions = FilterService.filter(options, searchFields.value, $state.filterValue, props.filterMatchMode, props.filterLocale);

        if (props.optionGroupLabel) {
            const optionGroups = props.options || [];
            const filtered = [];

            optionGroups.forEach((group) => {
                const groupChildren = getOptionGroupChildren(group);
                const filteredItems = groupChildren.filter((item) => filteredOptions.includes(item));

                if (filteredItems.length > 0) filtered.push({ ...group, [typeof props.optionGroupChildren === 'string' ? props.optionGroupChildren : 'items']: [...filteredItems] });
            });

            return flatOptions(filtered);
        }

        return filteredOptions;
    }

    return options;
});
const hasSelectedOption = computed(() => {
    return $filled.value;
});
const selectedOption = computed(() => {
    const options = props.optionGroupLabel ? flatOptions(props.options) : props.options || [];

    return options.find(isValidSelectedOption);
});
const label = computed(() => {
    return selectedOption.value !== undefined ? getOptionLabel(selectedOption.value) : props.placeholder || 'p-emptylabel';
});
const editableInputValue = computed(() => {
    return selectedOption.value !== undefined ? getOptionLabel(selectedOption.value) : $state.d_value || '';
});
const equalityKey = computed(() => {
    return props.optionValue ? null : props.dataKey;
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
    return $filled.value ? selectionMessageText.value.replaceAll('{0}', '1') : emptySelectionMessageText.value;
});
const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? `${$id.value}_${$state.focusedOptionIndex}` : null;
});
const ariaSetSize = computed(() => {
    return visibleOptions.value.filter((option) => !isOptionGroup(option)).length;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $state.d_value != null && !props.disabled && !props.loading;
});
const virtualScrollerDisabled = computed(() => {
    return !props.virtualScrollerOptions;
});
const containerDataP = computed(() => {
    return cn({
        invalid: $invalid.value,
        disabled: props.disabled,
        focus: $state.focused,
        fluid: $fluid.value,
        filled: $variant.value === 'filled',
        [props.size]: props.size
    });
});
const labelDataP = computed(() => {
    return cn({
        placeholder: !props.editable && label.value === props.placeholder,
        clearable: props.showClear,
        disabled: props.disabled,
        editable: props.editable,
        [props.size]: props.size,
        empty: !props.editable && !$slots['value'] && (label.value === 'p-emptylabel' || label.value.length === 0)
    });
});
const dropdownIconDataP = computed(() => {
    return cn({
        [props.size]: props.size
    });
});
const overlayDataP = computed(() => {
    return cn({
        ['portal-' + props.appendTo]: 'portal-' + props.appendTo
    });
});

function getOptionIndex(index, fn) {
    return virtualScrollerDisabled.value ? index : fn && fn(index)['index'];
}

function getOptionLabel(option) {
    return props.optionLabel ? resolveFieldData(option, props.optionLabel) : option;
}

function getOptionValue(option) {
    return props.optionValue ? resolveFieldData(option, props.optionValue) : option;
}

function getOptionRenderKey(option, index) {
    return (props.dataKey ? resolveFieldData(option, props.dataKey) : getOptionLabel(option)) + '_' + index;
}

function getPTItemOptions(option, itemOptions, index, key) {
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
    $state.overlayVisible = true;
    $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : props.autoOptionFocus ? findFirstFocusedOptionIndex() : props.editable ? -1 : findSelectedOptionIndex();

    isFocus && focus($refs.focusInput);
}

function hide(isFocus) {
    const _hide = () => {
        emit('before-hide');
        $state.overlayVisible = false;
        $state.clicked = false;
        $state.focusedOptionIndex = -1;
        $fields.searchValue = '';

        props.resetFilterOnHide && ($state.filterValue = null);
        isFocus && focus($refs.focusInput);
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

    $state.focused = true;

    if ($state.overlayVisible) {
        $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : props.autoOptionFocus ? findFirstFocusedOptionIndex() : props.editable ? -1 : findSelectedOptionIndex();
        scrollInView($state.focusedOptionIndex);
    }

    emit('focus', event);
}

function onBlur(event) {
    setTimeout(() => {
        $state.focused = false;
        $state.focusedOptionIndex = -1;
        $fields.searchValue = '';
        emit('blur', event);
        formField.value.onBlur?.(event);
    }, 100);
}

function onKeyDown(event) {
    if (props.disabled) {
        event.preventDefault();

        return;
    }

    if (isAndroid()) {
        switch (event.code) {
            case 'Backspace':
                onBackspaceKey(event, props.editable);
                break;
            case 'Enter':
            case 'NumpadDecimal':
                onEnterKey(event);
                break;
            default:
                event.preventDefault();
                return;
        }
    }

    const metaKey = event.metaKey || event.ctrlKey;

    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event, props.editable);
            break;

        case 'ArrowLeft':
        case 'ArrowRight':
            onArrowLeftKey(event, props.editable);
            break;

        case 'Home':
            onHomeKey(event, props.editable);
            break;

        case 'End':
            onEndKey(event, props.editable);
            break;

        case 'PageDown':
            onPageDownKey(event);
            break;

        case 'PageUp':
            onPageUpKey(event);
            break;

        case 'Space':
            onSpaceKey(event, props.editable);
            break;

        case 'Enter':
        case 'NumpadEnter':
            onEnterKey(event);
            break;

        case 'Escape':
            onEscapeKey(event);
            break;

        case 'Tab':
            onTabKey(event);
            break;

        case 'Backspace':
            onBackspaceKey(event, props.editable);
            break;

        case 'ShiftLeft':
        case 'ShiftRight':
            //NOOP
            break;

        default:
            if (!metaKey && isPrintableCharacter(event.key)) {
                !$state.overlayVisible && show();
                !props.editable && searchOptions(event, event.key);

                if (props.filter) {
                    nextTick(() => {
                        if ($refs.filterInput) {
                            focus($refs.filterInput.$el);
                        }
                    });
                }
            }

            break;
    }

    $state.clicked = false;
}

function onEditableInput(event) {
    const value = event.target.value;

    $fields.searchValue = '';
    const matched = searchOptions(event, value);

    !matched && ($state.focusedOptionIndex = -1);

    updateModel(event, value);

    !$state.overlayVisible && isNotEmpty(value) && show();
}

function onContainerClick(event) {
    if (props.disabled || props.loading) {
        return;
    }

    if (event.target.tagName === 'INPUT' || event.target.getAttribute('data-pc-section') === 'clearicon' || event.target.closest('[data-pc-section="clearicon"]')) {
        return;
    } else if (!$fields.overlay || !$fields.overlay.contains(event.target)) {
        $state.overlayVisible ? hide(true) : show(true);
    }

    $state.clicked = true;
}

function onClearClick(event) {
    updateModel(event, null);
    props.resetFilterOnClear && ($state.filterValue = null);
}

function onFirstHiddenFocus(event) {
    const focusableEl = event.relatedTarget === $refs.focusInput ? getFirstFocusableElement($fields.overlay, ':not([data-p-hidden-focusable="true"])') : $refs.focusInput;

    focus(focusableEl);
}

function onLastHiddenFocus(event) {
    const focusableEl = event.relatedTarget === $refs.focusInput ? getLastFocusableElement($fields.overlay, ':not([data-p-hidden-focusable="true"])') : $refs.focusInput;

    focus(focusableEl);
}

function onOptionSelect(event, option, isHide = true) {
    if (!$state.overlayVisible) return;

    const value = getOptionValue(option);
    updateModel(event, value);
    isHide && hide(true);
}

function onOptionMouseMove(event, index) {
    if (props.focusOnHover) {
        changeFocusedOptionIndex(event, index);
    }
}

function onFilterChange(event) {
    const value = event.target.value;

    $state.filterValue = value;
    $state.focusedOptionIndex = -1;
    emit('filter', { originalEvent: event, value });

    !virtualScrollerDisabled.value && $fields.virtualScroller.scrollToIndex(0);
}

function onFilterKeyDown(event) {
    // Check if the event is part of a text composition process (e.g., for Asian languages).
    // If event.isComposing is true, it means the user is still composing text and the input is not finalized.
    if (event.isComposing) return;

    switch (event.code) {
        case 'ArrowDown':
            onArrowDownKey(event);
            break;

        case 'ArrowUp':
            onArrowUpKey(event, true);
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

        case 'Escape':
            onEscapeKey(event);
            break;

        case 'Tab':
            onTabKey(event);
            break;

        default:
            break;
    }
}

function onFilterBlur() {
    $state.focusedOptionIndex = -1;
}

function onFilterUpdated() {
    if ($state.overlayVisible) {
        alignOverlay();
    }
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $el.value
    });
}

function onOverlayMouseDown(event) {
    onOverlayClick(event);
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
        show();
        props.editable && changeFocusedOptionIndex(event, findSelectedOptionIndex());
    } else {
        const optionIndex = $state.focusedOptionIndex !== -1 ? findNextOptionIndex($state.focusedOptionIndex) : $state.clicked ? findFirstOptionIndex() : findFirstFocusedOptionIndex();

        changeFocusedOptionIndex(event, optionIndex);
    }

    event.preventDefault();
}

function onArrowUpKey(event, pressedInInputText = false) {
    if (event.altKey && !pressedInInputText) {
        if ($state.focusedOptionIndex !== -1) {
            onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
        }

        $state.overlayVisible && hide();
        event.preventDefault();
    } else {
        const optionIndex = $state.focusedOptionIndex !== -1 ? findPrevOptionIndex($state.focusedOptionIndex) : $state.clicked ? findLastOptionIndex() : findLastFocusedOptionIndex();

        changeFocusedOptionIndex(event, optionIndex);

        !$state.overlayVisible && show();
        event.preventDefault();
    }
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
        changeFocusedOptionIndex(event, findFirstOptionIndex());

        !$state.overlayVisible && show();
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
        changeFocusedOptionIndex(event, findLastOptionIndex());

        !$state.overlayVisible && show();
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
    if (!$state.overlayVisible) {
        $state.focusedOptionIndex = -1; // reset
        onArrowDownKey(event);
    } else {
        if ($state.focusedOptionIndex !== -1) {
            onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
        }

        hide(true);
    }

    event.preventDefault();
}

function onSpaceKey(event, pressedInInputText = false) {
    !pressedInInputText && onEnterKey(event);
}

function onEscapeKey(event) {
    $state.overlayVisible && hide(true);
    event.preventDefault();
    event.stopPropagation(); //@todo will be changed next versionss
}

function onTabKey(event, pressedInInputText = false) {
    if (!pressedInInputText) {
        if ($state.overlayVisible && hasFocusableElements()) {
            focus($refs.firstHiddenFocusableElementOnOverlay);

            event.preventDefault();
        } else {
            if ($state.focusedOptionIndex !== -1) {
                onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
            }

            $state.overlayVisible && hide(props.filter);
        }
    }
}

function onBackspaceKey(event, pressedInInputText = false) {
    if (pressedInInputText) {
        !$state.overlayVisible && show();
    }
}

function onOverlayEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);

    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();
    scrollInView();

    // Issue: #7508
    $attrSelector && el.setAttribute($attrSelector, '');

    OverlayRegistry.register(el, $el.value);

    setTimeout(() => {
        props.autoFilterFocus && props.filter && focus($refs.filterInput.$el);
        autoUpdateModel();
    }, 1);
}

function onOverlayAfterEnter() {
    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();

    emit('show');
}

function onOverlayLeave(el) {
    el.style.pointerEvents = 'none';
    OverlayRegistry.unregister(el);
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();

    if (props.autoFilterFocus && props.filter && !props.editable) {
        nextTick(() => {
            if ($refs.filterInput) {
                focus($refs.filterInput.$el);
            }
        });
    }

    emit('hide');
    $fields.overlay = null;
}

function onOverlayAfterLeave(el) {
    ZIndex.clear(el);
}

function alignOverlay() {
    if (props.appendTo === 'self') {
        relativePosition($fields.overlay, $el.value);
    } else {
        if ($fields.overlay) {
            $fields.overlay.style.minWidth = getOuterWidth($el.value) + 'px';
            absolutePosition($fields.overlay, $el.value);
        }
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            const composedPath = event.composedPath();
            if ($state.overlayVisible && $fields.overlay && !composedPath.includes($el.value) && !composedPath.includes($fields.overlay) && !OverlayRegistry.isInside(event, $fields.overlay) && !OverlayRegistry.hasNestedOverlay($fields.overlay)) {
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

function bindLabelClickListener() {
    if (!props.editable && !$fields.labelClickListener) {
        const label = document.querySelector(`label[for="${props.labelId}"]`);

        if (label && isVisible(label)) {
            $fields.labelClickListener = () => {
                focus($refs.focusInput);
            };

            label.addEventListener('click', $fields.labelClickListener);
        }
    }
}

function unbindLabelClickListener() {
    if ($fields.labelClickListener) {
        const label = document.querySelector(`label[for="${props.labelId}"]`);

        if (label && isVisible(label)) {
            label.removeEventListener('click', $fields.labelClickListener);
        }
    }
}

function bindMatchMediaOrientationListener() {
    if (!$fields.matchMediaOrientationListener) {
        const query = matchMedia(`(orientation: portrait)`);

        $state.queryOrientation = query;

        $fields.matchMediaOrientationListener = () => {
            alignOverlay();
        };

        $state.queryOrientation.addEventListener('change', $fields.matchMediaOrientationListener);
    }
}

function unbindMatchMediaOrientationListener() {
    if ($fields.matchMediaOrientationListener) {
        $state.queryOrientation.removeEventListener('change', $fields.matchMediaOrientationListener);
        $state.queryOrientation = null;
        $fields.matchMediaOrientationListener = null;
    }
}

function hasFocusableElements() {
    return getFocusableElements($fields.overlay, ':not([data-p-hidden-focusable="true"])').length > 0;
}

function isOptionExactMatched(option) {
    return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale) == $fields.searchValue.toLocaleLowerCase(props.filterLocale);
}

function isOptionStartsWith(option) {
    return isValidOption(option) && typeof getOptionLabel(option) === 'string' && getOptionLabel(option)?.toLocaleLowerCase(props.filterLocale).startsWith($fields.searchValue.toLocaleLowerCase(props.filterLocale));
}

function isValidOption(option) {
    return isNotEmpty(option) && !(isOptionDisabled(option) || isOptionGroup(option));
}

function isValidSelectedOption(option) {
    return isValidOption(option) && isSelected(option);
}

function isSelected(option) {
    return equals($state.d_value, getOptionValue(option), equalityKey.value);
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
    return visibleOptions.value.findIndex((option) => isValidSelectedOption(option));
}

function findFirstFocusedOptionIndex() {
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findFirstOptionIndex() : selectedIndex;
}

function findLastFocusedOptionIndex() {
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findLastOptionIndex() : selectedIndex;
}

function searchOptions(event, char) {
    $fields.searchValue = ($fields.searchValue || '') + char;

    let optionIndex = -1;
    let matched = false;

    if (isNotEmpty($fields.searchValue)) {
        optionIndex = visibleOptions.value.findIndex((option) => isOptionExactMatched(option));

        if (optionIndex === -1) {
            optionIndex = visibleOptions.value.findIndex((option) => isOptionStartsWith(option));
        }

        if (optionIndex !== -1) {
            matched = true;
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

    return matched;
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
            element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } else if (!virtualScrollerDisabled.value) {
            $fields.virtualScroller && $fields.virtualScroller.scrollToIndex(index !== -1 ? index : $state.focusedOptionIndex);
        }
    });
}

function autoUpdateModel() {
    if (props.autoOptionFocus) {
        $state.focusedOptionIndex = findFirstFocusedOptionIndex();
    }

    if (props.selectOnFocus && props.autoOptionFocus && !$filled.value) {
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

register({
    visibleOptions,
    hasSelectedOption,
    label,
    selectedOption,
    editableInputValue,
    equalityKey,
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
    isClearIconVisible,
    virtualScrollerDisabled,
    containerDataP,
    labelDataP,
    dropdownIconDataP,
    overlayDataP,
    getOptionIndex,
    getOptionLabel,
    getOptionValue,
    getOptionRenderKey,
    getPTItemOptions,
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
    onEditableInput,
    onContainerClick,
    onClearClick,
    onFirstHiddenFocus,
    onLastHiddenFocus,
    onOptionSelect,
    onOptionMouseMove,
    onFilterChange,
    onFilterKeyDown,
    onFilterBlur,
    onFilterUpdated,
    onOverlayClick,
    onOverlayMouseDown,
    onOverlayKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onHomeKey,
    onEndKey,
    onPageUpKey,
    onPageDownKey,
    onEnterKey,
    onSpaceKey,
    onEscapeKey,
    onTabKey,
    onBackspaceKey,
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
    bindLabelClickListener,
    unbindLabelClickListener,
    bindMatchMediaOrientationListener,
    unbindMatchMediaOrientationListener,
    hasFocusableElements,
    isOptionExactMatched,
    isOptionStartsWith,
    isValidOption,
    isValidSelectedOption,
    isSelected,
    findFirstOptionIndex,
    findLastOptionIndex,
    findNextOptionIndex,
    findPrevOptionIndex,
    findSelectedOptionIndex,
    findFirstFocusedOptionIndex,
    findLastFocusedOptionIndex,
    searchOptions,
    changeFocusedOptionIndex,
    scrollInView,
    autoUpdateModel,
    updateModel,
    flatOptions,
    overlayRef,
    listRef,
    virtualScrollerRef,
    $fields
});

watch(
    () => props.modelValue,
    () => {
        $fields.isModelValueChanged = true;
    }
);
watch(
    () => props.options,
    () => {
        autoUpdateModel();
    }
);

finishSetup();

onMounted(() => {
    autoUpdateModel();
    bindLabelClickListener();
    bindMatchMediaOrientationListener();
});
onUpdated(() => {
    if ($state.overlayVisible && $fields.isModelValueChanged) {
        scrollInView(findSelectedOptionIndex());
    }

    $fields.isModelValueChanged = false;
});
onBeforeUnmount(() => {
    unbindOutsideClickListener();
    unbindResizeListener();
    unbindLabelClickListener();
    unbindMatchMediaOrientationListener();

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
