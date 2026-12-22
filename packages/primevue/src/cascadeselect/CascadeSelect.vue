<template>
    <div ref="container" :class="cx('root')" :style="sx('root')" @click="onContainerClick($event)" v-bind="ptmi('root')">
        <div class="p-hidden-accessible" v-bind="ptm('hiddenInputContainer')" :data-p-hidden-accessible="true">
            <input
                ref="focusInput"
                :id="inputId"
                type="text"
                :class="inputClass"
                :style="inputStyle"
                readonly
                :disabled="disabled"
                :placeholder="placeholder"
                :tabindex="!disabled ? tabindex : -1"
                role="combobox"
                :aria-label="ariaLabel"
                :aria-labelledby="ariaLabelledby"
                aria-haspopup="tree"
                :aria-expanded="overlayVisible"
                :aria-controls="overlayVisible ? $id + '_tree' : undefined"
                :aria-activedescendant="focused ? focusedOptionId : undefined"
                :aria-invalid="invalid || undefined"
                @focus="onFocus"
                @blur="onBlur"
                @keydown="onKeyDown"
                v-bind="{ ...inputProps, ...ptm('hiddenInput') }"
            />
        </div>
        <span :class="cx('label')" v-bind="ptm('label')">
            <slot name="value" :value="d_value" :placeholder="placeholder">
                {{ label }}
            </slot>
        </span>
        <slot v-if="isClearIconVisible" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick">
            <component :is="clearIcon ? 'i' : 'TimesIcon'" ref="clearIcon" :class="[cx('clearIcon'), clearIcon]" @click="onClearClick" v-bind="ptm('clearIcon')" data-pc-section="clearicon" />
        </slot>
        <div :class="cx('dropdown')" role="button" tabindex="-1" v-bind="ptm('dropdown')">
            <slot v-if="loading" name="loadingicon" :class="cx('loadingIcon')">
                <span v-if="loadingIcon" :class="[cx('loadingIcon'), 'pi-spin', loadingIcon]" aria-hidden="true" v-bind="ptm('loadingIcon')" />
                <SpinnerIcon v-else :class="cx('loadingIcon')" spin aria-hidden="true" v-bind="ptm('loadingIcon')" />
            </slot>
            <slot v-else name="dropdownicon" :class="cx('dropdownIcon')">
                <component :is="dropdownIcon ? 'span' : 'ChevronDownIcon'" :class="[cx('dropdownIcon'), dropdownIcon]" aria-hidden="true" v-bind="ptm('dropdownIcon')" />
            </slot>
        </div>
        <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenSearchResult')" :data-p-hidden-accessible="true">
            {{ searchResultMessageText }}
        </span>
        <Portal :appendTo="appendTo">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter" @after-enter="onOverlayAfterEnter" @leave="onOverlayLeave" @after-leave="onOverlayAfterLeave" v-bind="ptm('transition')">
                <div
                    v-if="overlayVisible"
                    :ref="overlayRef"
                    :class="[cx('overlay'), panelClass, overlayClass]"
                    :style="[panelStyle, overlayStyle]"
                    @click="onOverlayClick"
                    @keydown="onOverlayKeyDown"
                    v-bind="{ ...panelProps, ...overlayProps, ...ptm('overlay') }"
                >
                    <slot name="header" :value="d_value" :options="options" />
                    <div :class="cx('listContainer')" v-bind="ptm('listContainer')">
                        <CascadeSelectSub
                            :id="$id + '_tree'"
                            role="tree"
                            aria-orientation="horizontal"
                            :selectId="$id"
                            :focusedOptionId="focused ? focusedOptionId : undefined"
                            :options="processedOptions"
                            :activeOptionPath="activeOptionPath"
                            :level="0"
                            :templates="$slots"
                            :optionLabel="optionLabel"
                            :optionValue="optionValue"
                            :optionDisabled="optionDisabled"
                            :optionGroupIcon="optionGroupIcon"
                            :optionGroupLabel="optionGroupLabel"
                            :optionGroupChildren="optionGroupChildren"
                            :value="d_value"
                            @option-change="onOptionClick"
                            @option-focus-change="onOptionMouseMove"
                            @option-focus-enter-change="onOptionMouseEnter"
                            :pt="pt"
                            :unstyled="unstyled"
                        />
                    </div>
                    <span role="status" aria-live="polite" class="p-hidden-accessible" v-bind="ptm('hiddenSelectedMessage')" :data-p-hidden-accessible="true">
                        {{ selectedMessageText }}
                    </span>
                    <slot name="footer" :value="d_value" :options="options" />
                </div>
            </transition>
        </Portal>
    </div>
</template>

<script setup>
import { absolutePosition, addStyle, findSingle, focus, getOuterWidth, isTouchDevice, relativePosition } from '@openuxkit/utils/dom';
import { equals, findLastIndex, isEmpty, isNotEmpty, isPrintableCharacter, isString, resolveFieldData } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import AngleRightIcon from '@openvue/icons/angleright';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import SpinnerIcon from '@openvue/icons/spinner';
import TimesIcon from '@openvue/icons/times';
import CascadeSelectStyle from 'openvue/cascadeselect/style';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, toRef, toRefs, watch } from 'vue';
import { cascadeSelectProps, cascadeSelectEmits } from './BaseCascadeSelect.js';
import CascadeSelectSub from './CascadeSelectSub.vue';

defineOptions({ name: 'CascadeSelect', inheritAttrs: false, components: { CascadeSelectSub, Portal, ChevronDownIcon, SpinnerIcon, AngleRightIcon, TimesIcon } });

const props = defineProps(cascadeSelectProps);
const $state = reactive({});
const emit = defineEmits(cascadeSelectEmits);
const $base = useComponent({ name: 'CascadeSelect', props, state: $state, style: CascadeSelectStyle, provides: ['$pcCascadeSelect'] });
const { cx, ptm, ptmi, sx, $id, $attrSelector, getPrimeVue, register, finishSetup } = $base;
const { formField, $filled, writeValue } = useInput($base, props, emit);
Object.assign($state, {
    clicked: false,
    focused: false,
    focusedOptionInfo: { index: -1, level: 0, parentKey: '' },
    activeOptionPath: [],
    overlayVisible: false,
    dirty: false,
    mobileActive: false,
    query: null,
    queryMatches: false
});
const { clicked, focused, focusedOptionInfo, activeOptionPath, overlayVisible, dirty, mobileActive, query, queryMatches } = toRefs($state);
const d_value = toRef($state, 'd_value');
const $refs = useTemplateRefs(['container', 'focusInput', 'clearIcon']);
const $el = useRootElement();
const $fields = {
    outsideClickListener: undefined,
    matchMediaListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    overlay: undefined,
    searchTimeout: undefined,
    searchValue: undefined
};

const hasSelectedOption = computed(() => {
    return $filled.value;
});
const label = computed(() => {
    const label = props.placeholder || 'p-emptylabel';

    if ($filled.value) {
        const activeOptionPath = findOptionPathByValue($state.d_value);
        const processedOption = isNotEmpty(activeOptionPath) ? activeOptionPath[activeOptionPath.length - 1] : null;

        return processedOption ? getOptionLabel(processedOption.option) : label;
    }

    return label;
});
const processedOptions = computed(() => {
    return createProcessedOptions(props.options || []);
});
const visibleOptions = computed(() => {
    const processedOption = $state.activeOptionPath && $state.activeOptionPath.find((p) => p.key === $state.focusedOptionInfo.parentKey);

    return processedOption ? processedOption.children : processedOptions.value;
});
const equalityKey = computed(() => {
    return props.optionValue ? null : props.dataKey;
});
const searchResultMessageText = computed(() => {
    return isNotEmpty(visibleOptions.value) ? searchMessageText.value.replaceAll('{0}', visibleOptions.value.length) : emptySearchMessageText.value;
});
const searchMessageText = computed(() => {
    return props.searchMessage || getPrimeVue().config.locale.searchMessage || '';
});
const emptySearchMessageText = computed(() => {
    return props.emptySearchMessage || getPrimeVue().config.locale.emptySearchMessage || '';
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
    return $state.focusedOptionInfo.index !== -1 ? `${$id.value}${isNotEmpty($state.focusedOptionInfo.parentKey) ? '_' + $state.focusedOptionInfo.parentKey : ''}_${$state.focusedOptionInfo.index}` : null;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $state.d_value != null && isNotEmpty(props.options) && !props.disabled && !props.loading;
});

function getOptionLabel(option) {
    return props.optionLabel ? resolveFieldData(option, props.optionLabel) : option;
}

function getOptionValue(option) {
    return props.optionValue ? resolveFieldData(option, props.optionValue) : option;
}

function isOptionDisabled(option) {
    return props.optionDisabled ? resolveFieldData(option, props.optionDisabled) : false;
}

function getOptionGroupLabel(optionGroup) {
    return props.optionGroupLabel ? resolveFieldData(optionGroup, props.optionGroupLabel) : null;
}

function getOptionGroupChildren(optionGroup, level) {
    return isString(props.optionGroupChildren) ? resolveFieldData(optionGroup, props.optionGroupChildren) : resolveFieldData(optionGroup, props.optionGroupChildren[level]);
}

function isOptionGroup(option, level) {
    return Object.prototype.hasOwnProperty.call(option, props.optionGroupChildren[level]);
}

function getProccessedOptionLabel(processedOption = {}) {
    const grouped = isProccessedOptionGroup(processedOption);

    return grouped ? getOptionGroupLabel(processedOption.option, processedOption.level) : getOptionLabel(processedOption.option);
}

function isProccessedOptionGroup(processedOption) {
    return isNotEmpty(processedOption?.children);
}

function show(isFocus) {
    emit('before-show');
    $state.overlayVisible = true;
    $state.activeOptionPath = $filled.value ? findOptionPathByValue($state.d_value) : $state.activeOptionPath;

    if ($filled.value && isNotEmpty($state.activeOptionPath)) {
        const processedOption = $state.activeOptionPath[$state.activeOptionPath.length - 1];

        $state.focusedOptionInfo = { index: processedOption.index, level: processedOption.level, parentKey: processedOption.parentKey };
    } else {
        $state.focusedOptionInfo = { index: props.autoOptionFocus ? findFirstFocusedOptionIndex() : findSelectedOptionIndex(), level: 0, parentKey: '' };
    }

    isFocus && focus($refs.focusInput);
}

function hide(isFocus) {
    const _hide = () => {
        emit('before-hide');
        $state.overlayVisible = false;
        $state.clicked = false;
        $state.activeOptionPath = [];
        $state.focusedOptionInfo = { index: -1, level: 0, parentKey: '' };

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
    emit('focus', event);
}

function onBlur(event) {
    $state.focused = false;
    $state.focusedOptionInfo = { index: -1, level: 0, parentKey: '' };
    $fields.searchValue = '';
    emit('blur', event);
    formField.value.onBlur?.();
}

function onKeyDown(event) {
    if (props.disabled || props.loading) {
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

        case 'Space':
            onSpaceKey(event);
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

        case 'PageDown':
        case 'PageUp':
        case 'Backspace':
        case 'ShiftLeft':
        case 'ShiftRight':
            //NOOP
            break;

        default:
            if (!metaKey && isPrintableCharacter(event.key)) {
                !$state.overlayVisible && show();
                searchOptions(event, event.key);
            }

            break;
    }

    $state.clicked = false;
}

function onOptionChange(event) {
    const { processedOption, type } = event;

    if (isEmpty(processedOption)) return;

    const { index, key, level, parentKey, children } = processedOption;
    const grouped = isNotEmpty(children);
    const activeOptionPath = $state.activeOptionPath ? $state.activeOptionPath.filter((p) => p.parentKey !== parentKey && p.parentKey !== key) : [];

    $state.focusedOptionInfo = { index, level, parentKey };

    if (type == 'hover' && $state.queryMatches) {
        return;
    }

    if (grouped) {
        activeOptionPath.push(processedOption);
    }

    $state.activeOptionPath = activeOptionPath;
}

function onOptionClick(event) {
    const { originalEvent, processedOption, isFocus, isHide, preventSelection } = event;
    const { index, key, level, parentKey } = processedOption;
    const grouped = isProccessedOptionGroup(processedOption);
    const selected = isSelected(processedOption);

    if (selected) {
        $state.activeOptionPath = $state.activeOptionPath.filter((p) => key !== p.key && key.startsWith(p.key));
        $state.focusedOptionInfo = { index, level, parentKey };
    } else {
        if (grouped) {
            onOptionChange(event);
            onOptionGroupSelect(originalEvent, processedOption);
        } else {
            const activeOptionPath = $state.activeOptionPath.filter((p) => p.parentKey !== parentKey);

            activeOptionPath.push(processedOption);

            $state.focusedOptionInfo = { index, level, parentKey };

            if (!preventSelection || processedOption?.children.length !== 0) {
                $state.activeOptionPath = activeOptionPath;
                onOptionSelect(originalEvent, processedOption, isHide);
            }
        }
    }

    isFocus && focus($refs.focusInput);
}

function onOptionMouseEnter(event) {
    if (props.focusOnHover) {
        if (event.processedOption.level === 0) {
            $state.dirty = true;
        }

        if ($state.dirty || (!$state.dirty && isNotEmpty($state.d_value))) {
            onOptionChange({ ...event, type: 'hover' });
        } else if (!$state.dirty && event.processedOption.level === 0) {
            onOptionClick({ ...event, type: 'hover' });
        }
    }
}

function onOptionMouseMove(event) {
    if ($state.focused && props.focusOnHover) {
        changeFocusedOptionIndex(event, event.processedOption.index);
    }
}

function onOptionSelect(event, processedOption, isHide = true) {
    const value = getOptionValue(processedOption?.option);

    $state.activeOptionPath.forEach((p) => (p.selected = true));
    updateModel(event, value);
    isHide && hide(true);
}

function onOptionGroupSelect(event, processedOption) {
    $state.dirty = true;
    emit('group-change', { originalEvent: event, value: processedOption.option });
}

function onContainerClick(event) {
    if (props.disabled || props.loading) {
        return;
    }

    if (event.target.getAttribute('data-pc-section') === 'clearicon' || event.target.closest('[data-pc-section="clearicon"]')) {
        return;
    } else if (!$fields.overlay || !$fields.overlay.contains(event.target)) {
        $state.overlayVisible ? hide() : show();
        focus($refs.focusInput);
    }

    $state.clicked = true;
    emit('click', event);
}

function onClearClick(event) {
    updateModel(event, null);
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
        const optionIndex = $state.focusedOptionInfo.index !== -1 ? findNextOptionIndex($state.focusedOptionInfo.index) : $state.clicked ? findFirstOptionIndex() : findFirstFocusedOptionIndex();

        changeFocusedOptionIndex(event, optionIndex, true);
    }

    event.preventDefault();
}

function onArrowUpKey(event) {
    if (event.altKey) {
        if ($state.focusedOptionInfo.index !== -1) {
            const processedOption = visibleOptions.value[$state.focusedOptionInfo.index];
            const grouped = isProccessedOptionGroup(processedOption);

            !grouped && onOptionChange({ originalEvent: event, processedOption });
        }

        $state.overlayVisible && hide();
        event.preventDefault();
    } else {
        const optionIndex = $state.focusedOptionInfo.index !== -1 ? findPrevOptionIndex($state.focusedOptionInfo.index) : $state.clicked ? findLastOptionIndex() : findLastFocusedOptionIndex();

        changeFocusedOptionIndex(event, optionIndex, true);

        !$state.overlayVisible && show();
        event.preventDefault();
    }
}

function onArrowLeftKey(event) {
    if ($state.overlayVisible) {
        const processedOption = visibleOptions.value[$state.focusedOptionInfo.index];
        const parentOption = $state.activeOptionPath.find((p) => p.key === processedOption?.parentKey);
        const matched = $state.focusedOptionInfo.parentKey === '' || (parentOption && parentOption.key === $state.focusedOptionInfo.parentKey);
        const root = isEmpty(processedOption?.parent);

        if (matched) {
            $state.activeOptionPath = $state.activeOptionPath.filter((p) => p.parentKey !== $state.focusedOptionInfo.parentKey);
        }

        if (!root) {
            $state.focusedOptionInfo = { index: -1, parentKey: parentOption ? parentOption.parentKey : '' };
            $fields.searchValue = '';
            onArrowDownKey(event);
        }

        event.preventDefault();
    }
}

function onArrowRightKey(event) {
    if ($state.overlayVisible) {
        const processedOption = visibleOptions.value[$state.focusedOptionInfo.index];
        const grouped = isProccessedOptionGroup(processedOption);

        if (grouped) {
            const matched = $state.activeOptionPath.some((p) => processedOption?.key === p.key);

            if (matched) {
                $state.focusedOptionInfo = { index: -1, parentKey: processedOption?.key };
                $fields.searchValue = '';
                onArrowDownKey(event);
            } else {
                onOptionChange({ originalEvent: event, processedOption });
            }
        }

        event.preventDefault();
    }
}

function onHomeKey(event) {
    changeFocusedOptionIndex(event, findFirstOptionIndex());

    !$state.overlayVisible && show();
    event.preventDefault();
}

function onEndKey(event) {
    changeFocusedOptionIndex(event, findLastOptionIndex());

    !$state.overlayVisible && show();
    event.preventDefault();
}

function onEnterKey(event) {
    if (!$state.overlayVisible) {
        $state.focusedOptionInfo.index !== -1; // reset
        onArrowDownKey(event);
    } else {
        if ($state.focusedOptionInfo.index !== -1) {
            const processedOption = visibleOptions.value[$state.focusedOptionInfo.index];
            const grouped = isProccessedOptionGroup(processedOption);

            onOptionClick({ originalEvent: event, processedOption, preventSelection: false });
            !grouped && hide();
        }
    }

    event.preventDefault();
}

function onSpaceKey(event) {
    onEnterKey(event);
}

function onEscapeKey(event) {
    $state.overlayVisible && hide(true);
    event.preventDefault();
}

function onTabKey(event) {
    if ($state.focusedOptionInfo.index !== -1) {
        const processedOption = visibleOptions.value[$state.focusedOptionInfo.index];
        const grouped = isProccessedOptionGroup(processedOption);

        !grouped && onOptionChange({ originalEvent: event, processedOption });
    }

    $state.overlayVisible && hide();
}

function onOverlayEnter(el) {
    ZIndex.set('overlay', el, getPrimeVue().config.zIndex.overlay);

    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();
    scrollInView();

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
    OverlayRegistry.unregister(el);
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();

    emit('hide');
    $fields.overlay = null;
    $state.dirty = false;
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
            if ($state.overlayVisible && $fields.overlay && !$el.value.contains(event.target) && !$fields.overlay.contains(event.target) && !OverlayRegistry.isInside(event, $fields.overlay) && !OverlayRegistry.hasNestedOverlay($fields.overlay)) {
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

function bindMatchMediaListener() {
    if (!$fields.matchMediaListener) {
        const query = matchMedia(`(max-width: ${props.breakpoint})`);

        $state.query = query;
        $state.queryMatches = query.matches;

        $fields.matchMediaListener = () => {
            $state.queryMatches = query.matches;
            $state.mobileActive = false;
        };

        $state.query.addEventListener('change', $fields.matchMediaListener);
    }
}

function unbindMatchMediaListener() {
    if ($fields.matchMediaListener) {
        $state.query.removeEventListener('change', $fields.matchMediaListener);
        $fields.matchMediaListener = null;
    }
}

function isOptionMatched(processedOption) {
    return isValidOption(processedOption) && getProccessedOptionLabel(processedOption)?.toLocaleLowerCase(props.searchLocale).startsWith($fields.searchValue.toLocaleLowerCase(props.searchLocale));
}

function isValidOption(processedOption) {
    return isNotEmpty(processedOption) && !isOptionDisabled(processedOption.option);
}

function isValidSelectedOption(processedOption) {
    return isValidOption(processedOption) && isSelected(processedOption);
}

function isSelected(processedOption) {
    return $state.activeOptionPath && $state.activeOptionPath.some((p) => p.key === processedOption.key);
}

function findFirstOptionIndex() {
    return visibleOptions.value.findIndex((processedOption) => isValidOption(processedOption));
}

function findLastOptionIndex() {
    return findLastIndex(visibleOptions.value, (processedOption) => isValidOption(processedOption));
}

function findNextOptionIndex(index) {
    const matchedOptionIndex = index < visibleOptions.value.length - 1 ? visibleOptions.value.slice(index + 1).findIndex((processedOption) => isValidOption(processedOption)) : -1;

    return matchedOptionIndex > -1 ? matchedOptionIndex + index + 1 : index;
}

function findPrevOptionIndex(index) {
    const matchedOptionIndex = index > 0 ? findLastIndex(visibleOptions.value.slice(0, index), (processedOption) => isValidOption(processedOption)) : -1;

    return matchedOptionIndex > -1 ? matchedOptionIndex : index;
}

function findSelectedOptionIndex() {
    return visibleOptions.value.findIndex((processedOption) => isValidSelectedOption(processedOption));
}

function findFirstFocusedOptionIndex() {
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findFirstOptionIndex() : selectedIndex;
}

function findLastFocusedOptionIndex() {
    const selectedIndex = findSelectedOptionIndex();

    return selectedIndex < 0 ? findLastOptionIndex() : selectedIndex;
}

function findOptionPathByValue(value, localProcessedOptions, level = 0) {
    localProcessedOptions = localProcessedOptions || (level === 0 && processedOptions.value);

    if (!localProcessedOptions) return null;
    if (isEmpty(value)) return [];

    for (let i = 0; i < localProcessedOptions.length; i++) {
        const processedOption = localProcessedOptions[i];

        if (equals(value, getOptionValue(processedOption.option), equalityKey.value)) {
            return [processedOption];
        }

        const matchedOptions = findOptionPathByValue(value, processedOption.children, level + 1);

        if (matchedOptions) {
            matchedOptions.unshift(processedOption);

            return matchedOptions;
        }
    }
}

function searchOptions(event, char) {
    $fields.searchValue = ($fields.searchValue || '') + char;

    let optionIndex = -1;
    let matched = false;

    if (isNotEmpty($fields.searchValue)) {
        if ($state.focusedOptionInfo.index !== -1) {
            optionIndex = visibleOptions.value.slice($state.focusedOptionInfo.index).findIndex((processedOption) => isOptionMatched(processedOption));
            optionIndex = optionIndex === -1 ? visibleOptions.value.slice(0, $state.focusedOptionInfo.index).findIndex((processedOption) => isOptionMatched(processedOption)) : optionIndex + $state.focusedOptionInfo.index;
        } else {
            optionIndex = visibleOptions.value.findIndex((processedOption) => isOptionMatched(processedOption));
        }

        if (optionIndex !== -1) {
            matched = true;
        }

        if (optionIndex === -1 && $state.focusedOptionInfo.index === -1) {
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

function changeFocusedOptionIndex(event, index, preventSelection) {
    if ($state.focusedOptionInfo.index !== index) {
        $state.focusedOptionInfo.index = index;
        scrollInView();

        if (props.focusOnHover) {
            onOptionClick({ originalEvent: event, processedOption: visibleOptions.value[index], isHide: false, preventSelection });
        }

        if (props.selectOnFocus) {
            onOptionChange({ originalEvent: event, processedOption: visibleOptions.value[index], isHide: false });
        }
    }
}

function scrollInView(index = -1) {
    nextTick(() => {
        const id = index !== -1 ? `${$id.value}_${index}` : focusedOptionId.value;
        const element = findSingle($fields.overlay, `li[id="${id}"]`);

        if (element) {
            element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'start' });
        }
    });
}

function autoUpdateModel() {
    if (props.selectOnFocus && props.autoOptionFocus && !$filled.value) {
        $state.focusedOptionInfo.index = findFirstFocusedOptionIndex();
        onOptionChange({ processedOption: visibleOptions.value[$state.focusedOptionInfo.index], isHide: false });

        !$state.overlayVisible && ($state.focusedOptionInfo = { index: -1, level: 0, parentKey: '' });
    }
}

function updateModel(event, value) {
    writeValue(value, event);
    emit('change', { originalEvent: event, value });
}

function createProcessedOptions(options, level = 0, parent = {}, parentKey = '') {
    const processedOptions = [];

    options &&
        options.forEach((option, index) => {
            const key = (parentKey !== '' ? parentKey + '_' : '') + index;
            const newOption = {
                option,
                index,
                level,
                key,
                parent,
                parentKey
            };

            newOption['children'] = createProcessedOptions(getOptionGroupChildren(option, level), level + 1, newOption, key);
            processedOptions.push(newOption);
        });

    return processedOptions;
}

function overlayRef(el) {
    $fields.overlay = el;
}

register({
    hasSelectedOption,
    label,
    processedOptions,
    visibleOptions,
    equalityKey,
    searchResultMessageText,
    searchMessageText,
    emptySearchMessageText,
    emptyMessageText,
    selectionMessageText,
    emptySelectionMessageText,
    selectedMessageText,
    focusedOptionId,
    isClearIconVisible,
    getOptionLabel,
    getOptionValue,
    isOptionDisabled,
    getOptionGroupLabel,
    getOptionGroupChildren,
    isOptionGroup,
    getProccessedOptionLabel,
    isProccessedOptionGroup,
    show,
    hide,
    onFocus,
    onBlur,
    onKeyDown,
    onOptionChange,
    onOptionClick,
    onOptionMouseEnter,
    onOptionMouseMove,
    onOptionSelect,
    onOptionGroupSelect,
    onContainerClick,
    onClearClick,
    onOverlayClick,
    onOverlayKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onArrowLeftKey,
    onArrowRightKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    onSpaceKey,
    onEscapeKey,
    onTabKey,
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
    bindMatchMediaListener,
    unbindMatchMediaListener,
    isOptionMatched,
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
    findOptionPathByValue,
    searchOptions,
    changeFocusedOptionIndex,
    scrollInView,
    autoUpdateModel,
    updateModel,
    createProcessedOptions,
    overlayRef,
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
    bindMatchMediaListener();
});
onBeforeUnmount(() => {
    unbindOutsideClickListener();
    unbindResizeListener();
    unbindMatchMediaListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    if ($fields.overlay) {
        OverlayRegistry.unregister($fields.overlay);
        ZIndex.clear($fields.overlay);
        $fields.overlay = null;
    }

    if ($state.mobileActive) {
        $state.mobileActive = false;
    }
});

defineExpose({ show, hide });
</script>
