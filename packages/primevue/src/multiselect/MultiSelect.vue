<template>
    <div ref="container" :class="cx('root')" :style="sx('root')" @click="onContainerClick" :data-p="containerDataP" v-bind="ptmi('root')">
        <div class="p-hidden-accessible" v-bind="ptm('hiddenInputContainer')" :data-p-hidden-accessible="true">
            <input
                ref="focusInput"
                :id="inputId"
                type="text"
                readonly
                :disabled="disabled"
                :placeholder="placeholder"
                :tabindex="!disabled ? tabindex : -1"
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
                v-bind="ptm('hiddenInput')"
            />
        </div>
        <div :class="cx('labelContainer')" v-bind="ptm('labelContainer')">
            <div :class="cx('label')" :data-p="labelDataP" v-bind="ptm('label')">
                <slot name="value" :value="d_value" :placeholder="placeholder">
                    <template v-if="display === 'comma'">
                        {{ label || 'empty' }}
                    </template>
                    <template v-else-if="display === 'chip'">
                        <template v-if="loading && (!options || options.length === 0)">{{ placeholder || 'empty' }}</template>
                        <template v-else-if="chipSelectedItems">
                            <span>{{ label }}</span>
                        </template>
                        <template v-else-if="selectedValues.length">
                            <span v-for="(item, idx) of selectedValues" :key="`chip-${getLabelByValue(item)}_${idx}`" :class="cx('chipItem')" v-bind="ptm('chipItem')">
                                <slot name="chip" :value="item" :removeCallback="(event) => removeOption(event, item)">
                                    <!-- TODO: removetokenicon and removeTokenIcon  deprecated since v4.0. Use chipicon slot and chipIcon prop-->
                                    <Chip :class="cx('pcChip')" :label="getLabelByValue(item)" :removeIcon="chipIcon || removeTokenIcon" removable :unstyled="unstyled" @remove="removeOption($event, item)" :pt="ptm('pcChip')">
                                        <template #removeicon>
                                            <slot :name="$slots.chipicon ? 'chipicon' : 'removetokenicon'" :class="cx('chipIcon')" :item="item" :removeCallback="(event) => removeOption(event, item)" />
                                        </template>
                                    </Chip>
                                </slot>
                            </span>
                        </template>
                        <template v-else>{{ placeholder || 'empty' }}</template>
                    </template>
                </slot>
            </div>
        </div>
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
                <div v-if="overlayVisible" :ref="overlayRef" :style="[panelStyle, overlayStyle]" :class="[cx('overlay'), panelClass, overlayClass]" @click="onOverlayClick" @keydown="onOverlayKeyDown" :data-p="overlayDataP" v-bind="ptm('overlay')">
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
                    <div v-if="(showToggleAll && selectionLimit == null) || filter" :class="cx('header')" v-bind="ptm('header')">
                        <Checkbox
                            v-if="showToggleAll && selectionLimit == null"
                            :modelValue="allSelected"
                            :binary="true"
                            :disabled="disabled"
                            :variant="variant"
                            :aria-label="toggleAllAriaLabel"
                            @change="onToggleAll"
                            :unstyled="unstyled"
                            :pt="getHeaderCheckboxPTOptions('pcHeaderCheckbox')"
                            :formControl="{ novalidate: true }"
                        >
                            <template #icon="slotProps">
                                <component v-if="$slots.headercheckboxicon" :is="$slots.headercheckboxicon" :checked="slotProps.checked" :class="slotProps.class" />
                                <component v-else-if="slotProps.checked" :is="checkboxIcon ? 'span' : 'CheckIcon'" :class="[slotProps.class, { [checkboxIcon]: slotProps.checked }]" v-bind="getHeaderCheckboxPTOptions('pcHeaderCheckbox.icon')" />
                            </template>
                        </Checkbox>
                        <IconField v-if="filter" :class="cx('pcFilterContainer')" :unstyled="unstyled" :pt="ptm('pcFilterContainer')">
                            <InputText
                                ref="filterInput"
                                :value="filterValue"
                                @vue:mounted="onFilterUpdated"
                                @vue:updated="onFilterUpdated"
                                :class="cx('pcFilter')"
                                :placeholder="filterPlaceholder"
                                :disabled="disabled"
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
                        <span v-if="filter" role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenFilterResult')" :data-p-hidden-accessible="true">
                            {{ filterResultMessageText }}
                        </span>
                    </div>
                    <div :class="cx('listContainer')" :style="{ 'max-height': virtualScrollerDisabled ? scrollHeight : '' }" v-bind="ptm('listContainer')">
                        <VirtualScroller :ref="virtualScrollerRef" v-bind="virtualScrollerOptions" :items="visibleOptions" :style="{ height: scrollHeight }" :tabindex="-1" :disabled="virtualScrollerDisabled" :pt="ptm('virtualScroller')">
                            <template v-slot:content="{ styleClass, contentRef, items, getItemOptions, contentStyle, itemSize }">
                                <ul :ref="(el) => listRef(el, contentRef)" :id="$id + '_list'" :class="[cx('list'), styleClass]" :style="contentStyle" role="listbox" aria-multiselectable="true" :aria-label="listAriaLabel" v-bind="ptm('list')">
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
                                            :class="cx('option', { option, index: i, getItemOptions })"
                                            role="option"
                                            :aria-label="getOptionLabel(option)"
                                            :aria-selected="isSelected(option)"
                                            :aria-disabled="isOptionDisabled(option)"
                                            :aria-setsize="ariaSetSize"
                                            :aria-posinset="getAriaPosInset(getOptionIndex(i, getItemOptions))"
                                            @click="onOptionSelect($event, option, getOptionIndex(i, getItemOptions), true)"
                                            @mousemove="onOptionMouseMove($event, getOptionIndex(i, getItemOptions))"
                                            v-bind="getCheckboxPTOptions(option, getItemOptions, i, 'option')"
                                            :data-p-selected="isSelected(option)"
                                            :data-p-focused="focusedOptionIndex === getOptionIndex(i, getItemOptions)"
                                            :data-p-disabled="isOptionDisabled(option)"
                                        >
                                            <Checkbox
                                                :defaultValue="isSelected(option)"
                                                :binary="true"
                                                :tabindex="-1"
                                                :variant="variant"
                                                :unstyled="unstyled"
                                                :pt="getCheckboxPTOptions(option, getItemOptions, i, 'pcOptionCheckbox')"
                                                :formControl="{ novalidate: true }"
                                            >
                                                <template #icon="slotProps">
                                                    <component v-if="$slots.optioncheckboxicon || $slots.itemcheckboxicon" :is="$slots.optioncheckboxicon || $slots.itemcheckboxicon" :checked="slotProps.checked" :class="slotProps.class" />
                                                    <component
                                                        v-else-if="slotProps.checked"
                                                        :is="checkboxIcon ? 'span' : 'CheckIcon'"
                                                        :class="[slotProps.class, { [checkboxIcon]: slotProps.checked }]"
                                                        v-bind="getCheckboxPTOptions(option, getItemOptions, i, 'pcOptionCheckbox.icon')"
                                                    />
                                                </template>
                                            </Checkbox>
                                            <slot name="option" :option="option" :selected="isSelected(option)" :index="getOptionIndex(i, getItemOptions)">
                                                <span v-bind="ptm('optionLabel')">{{ getOptionLabel(option) }}</span>
                                            </slot>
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
import { absolutePosition, addStyle, findSingle, focus, getFirstFocusableElement, getFocusableElements, getLastFocusableElement, getOuterWidth, isTouchDevice, relativePosition } from '@openuxkit/utils/dom';
import { equals, findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, resolveFieldData } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { FilterService } from '@openvue/core/api';
import { toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import CheckIcon from '@openvue/icons/check';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import SearchIcon from '@openvue/icons/search';
import SpinnerIcon from '@openvue/icons/spinner';
import TimesIcon from '@openvue/icons/times';
import Checkbox from 'openvue/checkbox';
import Chip from 'openvue/chip';
import IconField from 'openvue/iconfield';
import InputIcon from 'openvue/inputicon';
import InputText from 'openvue/inputtext';
import MultiSelectStyle from 'openvue/multiselect/style';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import Ripple from 'openvue/ripple';
import VirtualScroller from 'openvue/virtualscroller';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, toRaw, toRef, toRefs, watch } from 'vue';
import { multiSelectProps, multiSelectEmits } from './BaseMultiSelect.js';

defineOptions({ name: 'MultiSelect', inheritAttrs: false, components: { InputText, Checkbox, VirtualScroller, Portal, Chip, IconField, InputIcon, TimesIcon, SearchIcon, ChevronDownIcon, SpinnerIcon, CheckIcon } });

const props = defineProps(multiSelectProps);
const $state = reactive({});
const emit = defineEmits(multiSelectEmits);
const $base = useComponent({ name: 'MultiSelect', props, state: $state, style: MultiSelectStyle, provides: ['$pcMultiSelect'] });
const { cx, ptm, ptmi, sx, $id, $attrSelector, getPrimeVue, register, finishSetup } = $base;
const { formField, $filled, $invalid, writeValue, $variant, $fluid, $pcFluid } = useInput($base, props, emit, null);
Object.assign($state, {
    clicked: false,
    focused: false,
    focusedOptionIndex: -1,
    filterValue: null,
    overlayVisible: false
});
const { clicked, focused, focusedOptionIndex, filterValue, overlayVisible } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['container', 'focusInput', 'clearIcon', 'firstHiddenFocusableElementOnOverlay', 'filterInput', 'lastHiddenFocusableElementOnOverlay']);
const $el = useRootElement();
const $fields = {
    outsideClickListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    overlay: undefined,
    list: undefined,
    virtualScroller: undefined,
    startRangeIndex: undefined,
    searchTimeout: undefined,
    searchValue: undefined,
    selectOnFocus: undefined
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
const label = computed(() => {
    // TODO: Refactor
    let label;

    if ($state.d_value && $state.d_value.length) {
        if (props.loading && (!props.options || props.options.length === 0)) {
            label = props.placeholder;
        } else if (isNotEmpty(props.maxSelectedLabels) && selectedValues.value.length > props.maxSelectedLabels) {
            return getSelectedItemsLabel();
        } else {
            label = selectedValues.value.length ? selectedValues.value.map((value) => getLabelByValue(value)).join(', ') : props.placeholder;
        }
    } else {
        label = props.placeholder;
    }

    return label;
});
const selectedValues = computed(() => {
    return ($state.d_value || []).filter((value) => isNotEmpty(getLabelByValue(value)));
});
const chipSelectedItems = computed(() => {
    return isNotEmpty(props.maxSelectedLabels) && selectedValues.value.length > props.maxSelectedLabels;
});
const allSelected = computed(() => {
    return props.selectAll !== null ? props.selectAll : isNotEmpty(visibleOptions.value) && visibleOptions.value.every((option) => isOptionGroup(option) || isOptionDisabled(option) || isSelected(option));
});
const hasSelectedOption = computed(() => {
    return $filled.value;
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
const optionsBySelectionKey = computed(() => {
    const options = props.optionGroupLabel ? flatOptions(props.options) : props.options || [];
    const optionsByKey = new Map();

    options.forEach((option) => {
        if (isOptionGroup(option)) return;

        const key = getSelectionKey(getOptionValue(option));

        !optionsByKey.has(key) && optionsByKey.set(key, option);
    });

    return optionsByKey;
});
const searchFields = computed(() => {
    return props.filterFields || [props.optionLabel];
});
const maxSelectionLimitReached = computed(() => {
    return props.selectionLimit && $state.d_value && $state.d_value.length === props.selectionLimit;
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
    return $filled.value ? selectionMessageText.value.replaceAll('{0}', $state.d_value.length) : emptySelectionMessageText.value;
});
const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? `${$id.value}_${$state.focusedOptionIndex}` : null;
});
const ariaSetSize = computed(() => {
    return visibleOptions.value.filter((option) => !isOptionGroup(option)).length;
});
const toggleAllAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria[allSelected.value ? 'selectAll' : 'unselectAll'] : undefined;
});
const listAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.listLabel : undefined;
});
const virtualScrollerDisabled = computed(() => {
    return !props.virtualScrollerOptions;
});
const hasFluid = computed(() => {
    return isEmpty(props.fluid) ? !!$pcFluid : props.fluid;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $state.d_value && $state.d_value.length && $state.d_value != null && isNotEmpty(props.options) && !props.disabled && !props.loading;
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
        placeholder: label.value === props.placeholder,
        clearable: props.showClear,
        disabled: props.disabled,
        [props.size]: props.size,
        'has-chip': props.display === 'chip' && selectedValues.value.length && (props.maxSelectedLabels ? selectedValues.value.length <= props.maxSelectedLabels : true),
        empty: !props.placeholder && !selectedValues.value.length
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
    return props.dataKey ? resolveFieldData(option, props.dataKey) : getOptionLabel(option) + `_${index}`;
}

function getHeaderCheckboxPTOptions(key) {
    return ptm(key, {
        context: {
            selected: allSelected.value
        }
    });
}

function getCheckboxPTOptions(option, itemOptions, index, key) {
    return ptm(key, {
        context: {
            selected: isSelected(option),
            focused: $state.focusedOptionIndex === getOptionIndex(index, itemOptions),
            disabled: isOptionDisabled(option)
        }
    });
}

function isOptionDisabled(option) {
    if (maxSelectionLimitReached.value && !isSelected(option)) {
        return true;
    }

    return props.optionDisabled ? resolveFieldData(option, props.optionDisabled) : false;
}

function isOptionGroup(option) {
    return !!(props.optionGroupLabel && option.optionGroup && option.group);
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
    $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : props.autoOptionFocus ? findFirstFocusedOptionIndex() : findSelectedOptionIndex();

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
        $state.focusedOptionIndex = $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : props.autoOptionFocus ? findFirstFocusedOptionIndex() : findSelectedOptionIndex();
        !props.autoFilterFocus && scrollInView($state.focusedOptionIndex);
    }

    emit('focus', event);
}

function onBlur(event) {
    $state.clicked = false;
    $state.focused = false;
    $state.focusedOptionIndex = -1;
    $fields.searchValue = '';
    emit('blur', event);
    formField.value.onBlur?.();
}

function onKeyDown(event) {
    if (props.disabled) {
        event.preventDefault();

        return;
    }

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
            onEnterKey(event);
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

        default:
            if (event.code === 'KeyA' && metaKey) {
                const value = visibleOptions.value.filter((option) => isValidOption(option)).map((option) => getOptionValue(option));

                updateModel(event, value);

                event.preventDefault();
                break;
            }

            if (!metaKey && isPrintableCharacter(event.key)) {
                !$state.overlayVisible && show();
                searchOptions(event);
                event.preventDefault();
            }

            break;
    }

    $state.clicked = false;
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
    updateModel(event, []);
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

function onOptionSelect(event, option, index = -1, isFocus = false) {
    if (props.disabled || isOptionDisabled(option)) {
        return;
    }

    let selected = isSelected(option);
    let value = null;

    if (selected) value = $state.d_value.filter((val) => !isEquals(val, getOptionValue(option)));
    else value = [...($state.d_value || []), getOptionValue(option)];

    updateModel(event, value);
    index !== -1 && ($state.focusedOptionIndex = index);
    isFocus && focus($refs.focusInput);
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
            .map((option) => getOptionValue(option));

        updateModel(event, value);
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
            onTabKey(event, true);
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
    } else {
        const optionIndex = $state.focusedOptionIndex !== -1 ? findNextOptionIndex($state.focusedOptionIndex) : $state.clicked ? findFirstOptionIndex() : findFirstFocusedOptionIndex();

        if (event.shiftKey) {
            onOptionSelectRange(event, $fields.startRangeIndex, optionIndex);
        }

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

        if (event.shiftKey) {
            onOptionSelectRange(event, optionIndex, $fields.startRangeIndex);
        }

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
        let metaKey = event.metaKey || event.ctrlKey;
        let optionIndex = findFirstOptionIndex();

        if (event.shiftKey && metaKey) {
            onOptionSelectRange(event, optionIndex, $fields.startRangeIndex);
        }

        changeFocusedOptionIndex(event, optionIndex);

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
        let metaKey = event.metaKey || event.ctrlKey;
        let optionIndex = findLastOptionIndex();

        if (event.shiftKey && metaKey) {
            onOptionSelectRange(event, $fields.startRangeIndex, optionIndex);
        }

        changeFocusedOptionIndex(event, optionIndex);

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
            if (event.shiftKey) onOptionSelectRange(event, $state.focusedOptionIndex);
            else onOptionSelect(event, visibleOptions.value[$state.focusedOptionIndex]);
        }
    }

    event.preventDefault();
}

function onEscapeKey(event) {
    if ($state.overlayVisible) {
        hide(true);
        event.stopPropagation();
    }

    event.preventDefault();
}

function onTabKey(event, pressedInInputText = false) {
    if (!pressedInInputText) {
        if ($state.overlayVisible && hasFocusableElements()) {
            focus(event.shiftKey ? $refs.lastHiddenFocusableElementOnOverlay : $refs.firstHiddenFocusableElementOnOverlay);

            event.preventDefault();
        } else {
            $state.overlayVisible && hide(props.filter);
        }
    }
}

function onShiftKey() {
    $fields.startRangeIndex = $state.focusedOptionIndex;
}

function onOverlayEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);

    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();
    scrollInView();

    props.autoFilterFocus && focus($refs.filterInput.$el);
    autoUpdateModel();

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
    if (props.appendTo === 'self') {
        relativePosition($fields.overlay, $el.value);
    } else {
        $fields.overlay.style.minWidth = getOuterWidth($el.value) + 'px';
        absolutePosition($fields.overlay, $el.value);
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.overlayVisible && isOutsideClicked(event) && !OverlayRegistry.isInside(event, $fields.overlay) && !OverlayRegistry.hasNestedOverlay($fields.overlay)) {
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
    return !($el.value.isSameNode(event.target) || $el.value.contains(event.target) || ($fields.overlay && $fields.overlay.contains(event.target)));
}

function getLabelByValue(value) {
    let matchedOption = usesCustomEquality.value ? undefined : optionsBySelectionKey.value.get(getSelectionKey(value));

    // An equal copy of an option object has a different key, so it can only be found by deep equality.
    if (matchedOption === undefined && mayMatchEqualCopy(value)) {
        const options = props.optionGroupLabel ? flatOptions(props.options) : props.options || [];

        matchedOption = options.find((option) => !isOptionGroup(option) && isEquals(value, getOptionValue(option)));
    }

    return getOptionLabel(matchedOption);
}

function getSelectedItemsLabel() {
    let pattern = /{(.*?)}/;
    const selectedItemsLabel = props.selectedItemsLabel || getPrimeVue().config.locale.selectionMessage;

    if (pattern.test(selectedItemsLabel)) {
        return selectedItemsLabel.replace(selectedItemsLabel.match(pattern)[0], selectedValues.value.length + '');
    }

    return selectedItemsLabel;
}

function onToggleAll(event) {
    if (props.selectAll !== null) {
        emit('selectall-change', { originalEvent: event, checked: !allSelected.value });
    } else {
        const value = allSelected.value ? [] : visibleOptions.value.filter((option) => isValidOption(option)).map((option) => getOptionValue(option));

        updateModel(event, value);
    }
}

function removeOption(event, optionValue) {
    event.stopPropagation();
    let value = $state.d_value.filter((val) => !isEquals(val, optionValue));

    updateModel(event, value);
}

function clearFilter() {
    $state.filterValue = null;
}

function hasFocusableElements() {
    return getFocusableElements($fields.overlay, ':not([data-p-hidden-focusable="true"])').length > 0;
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
    return props.selectionEquals ? props.selectionEquals(value, optionValue) : equals(value, optionValue, equalityKey.value);
}

function getSelectionKey(value) {
    return equalityKey.value ? resolveFieldData(value, equalityKey.value) : toRaw(value);
}

function mayMatchEqualCopy(value) {
    return usesCustomEquality.value || (!equalityKey.value && typeof value === 'object' && value !== null);
}

function isSelected(option) {
    const optionValue = getOptionValue(option);

    if (!usesCustomEquality.value && selectedKeys.value.has(getSelectionKey(optionValue))) return true;

    return mayMatchEqualCopy(optionValue) && ($state.d_value || []).some((value) => isEquals(value, optionValue));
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

        // Newest selected value first.
        for (let index = $state.d_value.length - 1; index >= 0; index--) {
            const value = $state.d_value[index];
            const matchedOptionIndex = optionIndexes?.get(getSelectionKey(value));

            if (matchedOptionIndex !== undefined) return matchedOptionIndex;

            if (mayMatchEqualCopy(value)) {
                const copyIndex = visibleOptions.value.findIndex((option) => isValidOption(option) && isEquals(value, getOptionValue(option)));

                if (copyIndex > -1) return copyIndex;
            }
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
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findLastOptionIndex() : selectedIndex;
}

function searchOptions(event) {
    $fields.searchValue = ($fields.searchValue || '') + event.key;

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

function changeFocusedOptionIndex(event, index) {
    if ($state.focusedOptionIndex !== index) {
        $state.focusedOptionIndex = index;
        scrollInView();

        if ($fields.selectOnFocus) {
            onOptionSelect(event, visibleOptions.value[index]);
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

    if ($fields.selectOnFocus && props.autoOptionFocus && !$filled.value) {
        const value = getOptionValue(visibleOptions.value[$state.focusedOptionIndex]);

        updateModel(null, [value]);
    }
}

function updateModel(event, value) {
    writeValue(value, event);
    emit('change', { originalEvent: event, value });
}

function flatOptions(options) {
    return (options || []).reduce((result, option, index) => {
        const optionGroupChildren = getOptionGroupChildren(option);

        if (optionGroupChildren && Array.isArray(optionGroupChildren)) {
            result.push({ optionGroup: option, group: true, index });
            optionGroupChildren.forEach((o) => result.push(o));
        } else {
            result.push(option);
        }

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
    label,
    selectedValues,
    chipSelectedItems,
    allSelected,
    hasSelectedOption,
    equalityKey,
    usesCustomEquality,
    selectedKeys,
    optionsBySelectionKey,
    searchFields,
    maxSelectionLimitReached,
    filterResultMessageText,
    filterMessageText,
    emptyFilterMessageText,
    emptyMessageText,
    selectionMessageText,
    emptySelectionMessageText,
    selectedMessageText,
    focusedOptionId,
    ariaSetSize,
    toggleAllAriaLabel,
    listAriaLabel,
    virtualScrollerDisabled,
    hasFluid,
    isClearIconVisible,
    containerDataP,
    labelDataP,
    dropdownIconDataP,
    overlayDataP,
    getOptionIndex,
    getOptionLabel,
    getOptionValue,
    getOptionRenderKey,
    getHeaderCheckboxPTOptions,
    getCheckboxPTOptions,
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
    onContainerClick,
    onClearClick,
    onFirstHiddenFocus,
    onLastHiddenFocus,
    onOptionSelect,
    onOptionMouseMove,
    onOptionSelectRange,
    onFilterChange,
    onFilterKeyDown,
    onFilterBlur,
    onFilterUpdated,
    onOverlayClick,
    onOverlayKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onHomeKey,
    onEndKey,
    onPageUpKey,
    onPageDownKey,
    onEnterKey,
    onEscapeKey,
    onTabKey,
    onShiftKey,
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
    getLabelByValue,
    getSelectedItemsLabel,
    onToggleAll,
    removeOption,
    clearFilter,
    hasFocusableElements,
    isOptionMatched,
    isValidOption,
    isValidSelectedOption,
    isEquals,
    getSelectionKey,
    mayMatchEqualCopy,
    isSelected,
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
    () => props.options,
    () => {
        autoUpdateModel();
    }
);

finishSetup();

onMounted(() => {
    autoUpdateModel();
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
