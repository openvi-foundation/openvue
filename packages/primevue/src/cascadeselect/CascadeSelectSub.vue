<template>
    <ul :ref="containerRef" :class="cx('list')" v-bind="level === 0 ? ptm('list') : ptm('optionList')">
        <template v-for="(processedOption, index) of options" :key="getOptionLabelToRender(processedOption)">
            <li
                :id="getOptionId(processedOption)"
                :class="cx('option', { processedOption })"
                role="treeitem"
                :aria-label="getOptionLabelToRender(processedOption)"
                :aria-selected="isOptionGroup(processedOption) ? undefined : isOptionSelected(processedOption)"
                :aria-expanded="isOptionGroup(processedOption) ? isOptionActive(processedOption) : undefined"
                :aria-level="level + 1"
                :aria-setsize="options.length"
                :aria-posinset="index + 1"
                v-bind="getPTOptions(processedOption, index, 'option')"
                :data-p-option-group="isOptionGroup(processedOption)"
                :data-p-active="isOptionActive(processedOption)"
                :data-p-focus="isOptionFocused(processedOption)"
                :data-p-disabled="isOptionDisabled(processedOption)"
            >
                <div
                    v-ripple
                    :class="cx('optionContent')"
                    @click="onOptionClick($event, processedOption)"
                    @mouseenter="onOptionMouseEnter($event, processedOption)"
                    @mousemove="onOptionMouseMove($event, processedOption)"
                    v-bind="getPTOptions(processedOption, index, 'optionContent')"
                >
                    <component v-if="templates['option']" :is="templates['option']" :option="processedOption.option" :selected="isOptionGroup(processedOption) ? false : isOptionSelected(processedOption)" />
                    <span v-else :class="cx('optionText')" v-bind="getPTOptions(processedOption, index, 'optionText')">{{ getOptionLabelToRender(processedOption) }}</span>
                    <template v-if="isOptionGroup(processedOption)">
                        <span :class="cx('groupIconContainer')">
                            <component v-if="templates['optiongroupicon']" :is="templates['optiongroupicon']" :class="cx('groupIcon')" />
                            <span v-else-if="optionGroupIcon" :class="[cx('groupIcon'), optionGroupIcon]" aria-hidden="true" v-bind="getPTOptions(processedOption, index, 'groupIcon')" />
                            <AngleRightIcon v-else :class="cx('groupIcon')" aria-hidden="true" v-bind="getPTOptions(processedOption, index, 'groupIcon')" />
                        </span>
                    </template>
                </div>
                <CascadeSelectSub
                    v-if="isOptionGroup(processedOption) && isOptionActive(processedOption)"
                    role="group"
                    :class="cx('optionList')"
                    :selectId="selectId"
                    :focusedOptionId="focusedOptionId"
                    :options="getOptionGroupChildren(processedOption)"
                    :activeOptionPath="activeOptionPath"
                    :level="level + 1"
                    :templates="templates"
                    :optionLabel="optionLabel"
                    :optionValue="optionValue"
                    :optionDisabled="optionDisabled"
                    :optionGroupIcon="optionGroupIcon"
                    :optionGroupLabel="optionGroupLabel"
                    :optionGroupChildren="optionGroupChildren"
                    :value="value"
                    @option-change="$emit('option-change', $event)"
                    @option-focus-change="$emit('option-focus-change', $event)"
                    @option-focus-enter-change="$emit('option-focus-enter-change', $event)"
                    :pt="pt"
                    :unstyled="unstyled"
                />
            </li>
        </template>
    </ul>
</template>

<script setup>
import { equals, isNotEmpty, resolveFieldData } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import AngleRightIcon from '@openvue/icons/angleright';
import Ripple from 'openvue/ripple';
import { cascadeSelectSubProps, cascadeSelectSubEmits } from './BaseCascadeSelectSub.js';

defineOptions({ name: 'CascadeSelectSub', components: { AngleRightIcon } });

const props = defineProps(cascadeSelectSubProps);
const emit = defineEmits(cascadeSelectSubEmits);
const { cx, ptm, getPrimeVue, finishSetup } = useComponent({ name: 'CascadeSelectSub', props, hostName: 'CascadeSelect' });
const $fields = {
    container: undefined
};
const vRipple = toPlatformDirective(Ripple);

function getOptionId(processedOption) {
    return `${props.selectId}_${processedOption.key}`;
}

function getOptionLabel(processedOption) {
    return props.optionLabel ? resolveFieldData(processedOption.option, props.optionLabel) : processedOption.option;
}

function getOptionValue(processedOption) {
    return props.optionValue ? resolveFieldData(processedOption.option, props.optionValue) : processedOption.option;
}

function getPTOptions(processedOption, index, key) {
    return ptm(key, {
        context: {
            option: processedOption,
            index,
            level: props.level,
            optionGroup: isOptionGroup(processedOption),
            active: isOptionActive(processedOption),
            focused: isOptionFocused(processedOption),
            disabled: isOptionDisabled(processedOption)
        }
    });
}

function isOptionDisabled(processedOption) {
    return props.optionDisabled ? resolveFieldData(processedOption.option, props.optionDisabled) : false;
}

function getOptionGroupLabel(processedOption) {
    return props.optionGroupLabel ? resolveFieldData(processedOption.option, props.optionGroupLabel) : null;
}

function getOptionGroupChildren(processedOption) {
    return processedOption.children;
}

function isOptionGroup(processedOption) {
    return isNotEmpty(processedOption.children);
}

function isOptionSelected(processedOption) {
    return equals(props.value, processedOption?.option);
}

function isOptionActive(processedOption) {
    return props.activeOptionPath && props.activeOptionPath.some((path) => path.key === processedOption.key);
}

function isOptionFocused(processedOption) {
    return props.focusedOptionId === getOptionId(processedOption);
}

function getOptionLabelToRender(processedOption) {
    return isOptionGroup(processedOption) ? getOptionGroupLabel(processedOption) : getOptionLabel(processedOption);
}

function onOptionClick(event, processedOption) {
    emit('option-change', { originalEvent: event, processedOption, isFocus: true });
}

function onOptionMouseEnter(event, processedOption) {
    emit('option-focus-enter-change', { originalEvent: event, processedOption });
}

function onOptionMouseMove(event, processedOption) {
    emit('option-focus-change', { originalEvent: event, processedOption });
}

function containerRef(el) {
    $fields.container = el;
}

function listAriaLabel() {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.listLabel : undefined;
}

finishSetup({
    getOptionId,
    getOptionLabel,
    getOptionValue,
    getPTOptions,
    isOptionDisabled,
    getOptionGroupLabel,
    getOptionGroupChildren,
    isOptionGroup,
    isOptionSelected,
    isOptionActive,
    isOptionFocused,
    getOptionLabelToRender,
    onOptionClick,
    onOptionMouseEnter,
    onOptionMouseMove,
    containerRef,
    listAriaLabel,
    $fields
});
</script>
