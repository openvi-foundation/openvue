<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <div v-if="showSourceControls" :class="cx('sourceControls')" v-bind="ptm('sourceControls')" data-pc-group-section="controls">
            <slot name="sourcecontrolsstart"></slot>
            <Button :aria-label="moveUpAriaLabel" :disabled="moveDisabled(0)" @click="moveUp($event, 0)" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="ptm('pcSourceMoveUpButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="moveupicon">
                        <AngleUpIcon v-bind="ptm('pcSourceMoveUpButton')['icon']" data-pc-section="moveupicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveTopAriaLabel" :disabled="moveDisabled(0)" @click="moveTop($event, 0)" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="ptm('pcSourceMoveTopButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movetopicon">
                        <AngleDoubleUpIcon v-bind="ptm('pcSourceMoveTopButton')['icon']" data-pc-section="movetopicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveDownAriaLabel" :disabled="moveDisabled(0)" @click="moveDown($event, 0)" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="ptm('pcSourceMoveDownButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movedownicon">
                        <AngleDownIcon v-bind="ptm('pcSourceMoveDownButton')['icon']" data-pc-section="movedownicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveBottomAriaLabel" :disabled="moveDisabled(0)" @click="moveBottom($event, 0)" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="ptm('pcSourceMoveBottomButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movebottomicon">
                        <AngleDoubleDownIcon v-bind="ptm('pcSourceMoveBottomButton')['icon']" data-pc-section="movebottomicon" />
                    </slot>
                </template>
            </Button>
            <slot name="sourcecontrolsend"></slot>
        </div>
        <div :class="cx('sourceListContainer')" v-bind="ptm('sourceListContainer')" data-pc-group-section="listcontainer">
            <Listbox
                ref="sourceListRef"
                :id="idSource + '_list'"
                :modelValue="d_selection[0]"
                :options="sourceList"
                multiple
                :metaKeySelection="metaKeySelection"
                :listStyle="listStyle"
                :scrollHeight="scrollHeight"
                :tabindex="sourceList && sourceList.length > 0 ? tabindex : -1"
                :dataKey="dataKey"
                :autoOptionFocus="autoOptionFocus"
                :focusOnHover="focusOnHover"
                :striped="striped"
                :disabled="disabled"
                :pt="ptm('pcListbox')"
                :unstyled="unstyled"
                @focus="onListFocus($event, 'sourceList')"
                @blur="onListBlur($event, 'sourceList')"
                @change="onChangeSelection($event, 0)"
                @item-dblclick="onItemDblClick($event, 0)"
                data-pc-group-section="list"
            >
                <template v-if="$slots.sourceheader" #header>
                    <slot name="sourceheader"></slot>
                </template>
                <template #option="{ option, selected, index }">
                    <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
                </template>
                <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
            </Listbox>
        </div>
        <div :class="cx('transferControls')" v-bind="ptm('transferControls')" data-pc-group-section="controls">
            <slot name="movecontrolsstart"></slot>
            <Button :aria-label="moveToTargetAriaLabel" @click="moveToTarget" :disabled="moveDisabled(0)" v-bind="{ ...buttonProps, ...moveToTargetProps }" :pt="ptm('pcMoveToTargetButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movetotargeticon" :viewChanged="viewChanged">
                        <component :is="viewChanged ? 'AngleDownIcon' : 'AngleRightIcon'" v-bind="ptm('pcMoveToTargetButton')['icon']" data-pc-section="movetotargeticon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveAllToTargetAriaLabel" @click="moveAllToTarget" :disabled="moveAllDisabled('sourceList')" v-bind="{ ...buttonProps, ...moveAllToTargetProps }" :pt="ptm('pcMoveAllToTargetButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movealltotargeticon" :viewChanged="viewChanged">
                        <component :is="viewChanged ? 'AngleDoubleDownIcon' : 'AngleDoubleRightIcon'" v-bind="ptm('pcMoveAllToTargetButton')['icon']" data-pc-section="movealltotargeticon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveToSourceAriaLabel" @click="moveToSource" :disabled="moveDisabled(1)" v-bind="{ ...buttonProps, ...moveToSourceProps }" :pt="ptm('pcMoveToSourceButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movetosourceicon" :viewChanged="viewChanged">
                        <component :is="viewChanged ? 'AngleUpIcon' : 'AngleLeftIcon'" v-bind="ptm('pcMoveToSourceButton')['icon']" data-pc-section="movetosourceicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveAllToSourceAriaLabel" @click="moveAllToSource" :disabled="moveAllDisabled('targetList')" v-bind="{ ...buttonProps, ...moveAllToSourceProps }" :pt="ptm('pcMoveAllToSourceButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movealltosourceicon" :viewChanged="viewChanged">
                        <component :is="viewChanged ? 'AngleDoubleUpIcon' : 'AngleDoubleLeftIcon'" v-bind="ptm('pcMoveAllToSourceButton')['icon']" data-pc-section="movealltosourceicon" />
                    </slot>
                </template>
            </Button>
            <slot name="movecontrolsend"></slot>
        </div>
        <div :class="cx('targetListContainer')" v-bind="ptm('targetListContainer')" data-pc-group-section="listcontainer">
            <Listbox
                ref="targetListRef"
                :id="idTarget + '_list'"
                :modelValue="d_selection[1]"
                :options="targetList"
                multiple
                :metaKeySelection="metaKeySelection"
                :listStyle="listStyle"
                :scrollHeight="scrollHeight"
                :tabindex="targetList && targetList.length > 0 ? tabindex : -1"
                :dataKey="dataKey"
                :autoOptionFocus="autoOptionFocus"
                :focusOnHover="focusOnHover"
                :striped="striped"
                :disabled="disabled"
                :pt="ptm('pcListbox')"
                :unstyled="unstyled"
                @focus="onListFocus($event, 'targetList')"
                @blur="onListBlur($event, 'targetList')"
                @change="onChangeSelection($event, 1)"
                @item-dblclick="onItemDblClick($event, 1)"
                data-pc-group-section="list"
            >
                <template v-if="$slots.targetheader" #header>
                    <slot name="targetheader"></slot>
                </template>
                <template #option="{ option, selected, index }">
                    <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
                </template>
                <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
            </Listbox>
        </div>
        <div v-if="showTargetControls" :class="cx('targetControls')" v-bind="ptm('targetControls')" data-pc-group-section="controls">
            <slot name="targetcontrolsstart"></slot>
            <Button :aria-label="moveUpAriaLabel" :disabled="moveDisabled(1)" @click="moveUp($event, 1)" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="ptm('pcTargetMoveUpButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="moveupicon">
                        <AngleUpIcon v-bind="ptm('pcTargetMoveUpButton')['icon']" data-pc-section="moveupicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveTopAriaLabel" :disabled="moveDisabled(1)" @click="moveTop($event, 1)" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="ptm('pcTargetMoveTopButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movetopicon">
                        <AngleDoubleUpIcon v-bind="ptm('pcTargetMoveTopButton')['icon']" data-pc-section="movetopicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveDownAriaLabel" :disabled="moveDisabled(1)" @click="moveDown($event, 1)" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="ptm('pcTargetMoveDownButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movedownicon">
                        <AngleDownIcon v-bind="ptm('pcTargetMoveDownButton')['icon']" data-pc-section="movedownicon" />
                    </slot>
                </template>
            </Button>
            <Button :aria-label="moveBottomAriaLabel" :disabled="moveDisabled(1)" @click="moveBottom($event, 1)" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="ptm('pcTargetMoveBottomButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movebottomicon">
                        <AngleDoubleDownIcon v-bind="ptm('pcTargetMoveBottomButton')['icon']" data-pc-section="movebottomicon" />
                    </slot>
                </template>
            </Button>
            <slot name="targetcontrolsend"></slot>
        </div>
    </div>
</template>

<script setup>
import { find, scrollInView, setAttribute } from '@openuxkit/utils/dom';
import { findIndexInList, isEmpty } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import AngleDoubleDownIcon from '@openvue/icons/angledoubledown';
import AngleDoubleLeftIcon from '@openvue/icons/angledoubleleft';
import AngleDoubleRightIcon from '@openvue/icons/angledoubleright';
import AngleDoubleUpIcon from '@openvue/icons/angledoubleup';
import AngleDownIcon from '@openvue/icons/angledown';
import AngleLeftIcon from '@openvue/icons/angleleft';
import AngleRightIcon from '@openvue/icons/angleright';
import AngleUpIcon from '@openvue/icons/angleup';
import Button from 'openvue/button';
import Listbox from 'openvue/listbox';
import PickListStyle from 'openvue/picklist/style';
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { pickListProps, pickListEmits } from './BasePickList.js';

defineOptions({ name: 'PickList', inheritAttrs: false, components: { Listbox, Button, AngleRightIcon, AngleLeftIcon, AngleDownIcon, AngleUpIcon, AngleDoubleRightIcon, AngleDoubleLeftIcon, AngleDoubleDownIcon, AngleDoubleUpIcon } });

const props = defineProps(pickListProps);
const $state = reactive({});
const emit = defineEmits(pickListEmits);
const { cx, ptm, ptmi, isUnstyled, $id, $attrSelector, instance, getPrimeVue, register, finishSetup } = useComponent({ name: 'PickList', props, state: $state, style: PickListStyle, provides: ['$pcPickList'] });
Object.assign($state, {
    d_selection: props.selection,
    viewChanged: false
});
const { d_selection, viewChanged } = toRefs($state);
const $refs = useTemplateRefs({ sourceList: 'sourceListRef', targetList: 'targetListRef' });
const $fields = {
    itemTouched: undefined,
    reorderDirection: undefined,
    styleElement: undefined,
    media: undefined,
    mediaChangeListener: undefined,
    focusedOptionIndex: undefined
};
const vRipple = toPlatformDirective(Ripple);

const idSource = computed(() => {
    return `${$id.value}_source`;
});
const idTarget = computed(() => {
    return `${$id.value}_target`;
});
const sourceList = computed(() => {
    return props.modelValue && props.modelValue[0] ? props.modelValue[0] : null;
});
const targetList = computed(() => {
    return props.modelValue && props.modelValue[1] ? props.modelValue[1] : null;
});
const moveUpAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveUp : undefined;
});
const moveTopAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveTop : undefined;
});
const moveDownAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveDown : undefined;
});
const moveBottomAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveBottom : undefined;
});
const moveToTargetAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveToTarget : undefined;
});
const moveAllToTargetAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveAllToTarget : undefined;
});
const moveToSourceAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveToSource : undefined;
});
const moveAllToSourceAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.moveAllToSource : undefined;
});

function updateSelection(event) {
    emit('update:selection', $state.d_selection);
    emit('selection-change', {
        originalEvent: event,
        value: $state.d_selection
    });
}

function onChangeSelection(params, listIndex) {
    $state.d_selection[listIndex] = params.value;
    updateSelection(params.event);
}

function onListFocus(event, listType) {
    emit('focus', event, listType);
}

function onListBlur(event, listType) {
    emit('blur', event, listType);
}

function onReorderUpdate(event, value, listIndex) {
    emit('update:modelValue', value);
    emit('reorder', {
        originalEvent: event,
        value: value,
        direction: $fields.reorderDirection,
        listIndex
    });
}

function onItemDblClick(event, listIndex) {
    if (listIndex === 0) moveToTarget({ event: event.originalEvent });
    else if (listIndex === 1) moveToSource({ event: event.originalEvent });
}

function moveUp(event, listIndex) {
    if ($state.d_selection && $state.d_selection[listIndex]) {
        let valueList = [...props.modelValue[listIndex]];
        let selectionList = $state.d_selection[listIndex];
        let selectedIndices = selectionList.map((item) => findIndexInList(item, valueList)).sort((a, b) => a - b);

        for (let i = 0; i < selectedIndices.length; i++) {
            let selectedItemIndex = selectedIndices[i];

            if (selectedItemIndex !== 0) {
                let movedItem = valueList[selectedItemIndex];
                let temp = valueList[selectedItemIndex - 1];

                valueList[selectedItemIndex - 1] = movedItem;
                valueList[selectedItemIndex] = temp;
            } else {
                break;
            }
        }

        let value = [...props.modelValue];
        value[listIndex] = valueList;

        $fields.reorderDirection = 'up';
        onReorderUpdate(event, value, listIndex);
    }
}

function moveTop(event, listIndex) {
    if ($state.d_selection) {
        let valueList = [...props.modelValue[listIndex]];
        let selectionList = $state.d_selection[listIndex];

        for (let i = 0; i < selectionList.length; i++) {
            let selectedItem = selectionList[i];
            let selectedItemIndex = findIndexInList(selectedItem, valueList);

            if (selectedItemIndex !== 0) {
                let movedItem = valueList.splice(selectedItemIndex, 1)[0];

                valueList.unshift(movedItem);
            } else {
                break;
            }
        }

        let value = [...props.modelValue];
        value[listIndex] = valueList;

        $fields.reorderDirection = 'top';
        onReorderUpdate(event, value, listIndex);
    }
}

function moveDown(event, listIndex) {
    if ($state.d_selection && $state.d_selection[listIndex]) {
        let valueList = [...props.modelValue[listIndex]];
        let selectionList = $state.d_selection[listIndex];

        let selectedIndices = selectionList.map((item) => findIndexInList(item, valueList)).sort((a, b) => b - a);

        for (let i = 0; i < selectedIndices.length; i++) {
            let selectedItemIndex = selectedIndices[i];

            if (selectedItemIndex !== valueList.length - 1) {
                let movedItem = valueList[selectedItemIndex];
                let temp = valueList[selectedItemIndex + 1];

                valueList[selectedItemIndex + 1] = movedItem;
                valueList[selectedItemIndex] = temp;
            } else {
                break;
            }
        }

        let value = [...props.modelValue];
        value[listIndex] = valueList;

        $fields.reorderDirection = 'down';
        onReorderUpdate(event, value, listIndex);
    }
}

function moveBottom(event, listIndex) {
    if ($state.d_selection) {
        let valueList = [...props.modelValue[listIndex]];
        let selectionList = $state.d_selection[listIndex];

        for (let i = selectionList.length - 1; i >= 0; i--) {
            let selectedItem = selectionList[i];
            let selectedItemIndex = findIndexInList(selectedItem, valueList);

            if (selectedItemIndex !== valueList.length - 1) {
                let movedItem = valueList.splice(selectedItemIndex, 1)[0];

                valueList.push(movedItem);
            } else {
                break;
            }
        }

        let value = [...props.modelValue];
        value[listIndex] = valueList;

        $fields.reorderDirection = 'bottom';
        onReorderUpdate(event, value, listIndex);
    }
}

function moveToTarget(event) {
    let selection = $state.d_selection && $state.d_selection[0] ? $state.d_selection[0] : null;
    let sourceList = [...props.modelValue[0]];
    let targetList = [...props.modelValue[1]];

    if (selection) {
        for (let i = 0; i < selection.length; i++) {
            let selectedItem = selection[i];

            if (findIndexInList(selectedItem, targetList) == -1) {
                targetList.push(sourceList.splice(findIndexInList(selectedItem, sourceList), 1)[0]);
            }
        }

        let value = [...props.modelValue];

        value[0] = sourceList;
        value[1] = targetList;
        emit('update:modelValue', value);

        emit('move-to-target', {
            originalEvent: event,
            items: [...new Set(selection)]
        });

        $state.d_selection[0] = [];
        updateSelection(event);
    }
}

function moveAllToTarget(event) {
    if (props.modelValue[0]) {
        let sourceList = [...props.modelValue[0]];
        let targetList = [...props.modelValue[1]];

        emit('move-all-to-target', {
            originalEvent: event,
            items: sourceList
        });

        targetList = [...targetList, ...sourceList];
        sourceList = [];

        let value = [...props.modelValue];

        value[0] = sourceList;
        value[1] = targetList;
        emit('update:modelValue', value);

        $state.d_selection = [[], []];
        updateSelection(event);
    }
}

function moveToSource(event) {
    let selection = $state.d_selection && $state.d_selection[1] ? $state.d_selection[1] : null;
    let sourceList = [...props.modelValue[0]];
    let targetList = [...props.modelValue[1]];

    if (selection) {
        for (let i = 0; i < selection.length; i++) {
            let selectedItem = selection[i];

            if (findIndexInList(selectedItem, sourceList) == -1) {
                sourceList.push(targetList.splice(findIndexInList(selectedItem, targetList), 1)[0]);
            }
        }

        let value = [...props.modelValue];

        value[0] = sourceList;
        value[1] = targetList;
        emit('update:modelValue', value);

        emit('move-to-source', {
            originalEvent: event,
            items: [...new Set(selection)]
        });

        $state.d_selection[1] = [];
        updateSelection(event);
    }
}

function moveAllToSource(event) {
    if (props.modelValue[1]) {
        let sourceList = [...props.modelValue[0]];
        let targetList = [...props.modelValue[1]];

        emit('move-all-to-source', {
            originalEvent: event,
            items: targetList
        });

        sourceList = [...sourceList, ...targetList];
        targetList = [];

        let value = [...props.modelValue];

        value[0] = sourceList;
        value[1] = targetList;
        emit('update:modelValue', value);

        $state.d_selection = [[], []];
        updateSelection(event);
    }
}

function onItemClick(event, item, index, listIndex) {
    const listType = listIndex === 0 ? 'sourceList' : 'targetList';

    $fields.itemTouched = false;
    const selectionList = $state.d_selection[listIndex];
    const selectedIndex = findIndexInList(item, selectionList);
    const selected = selectedIndex != -1;
    const metaSelection = $fields.itemTouched ? false : props.metaKeySelection;
    const selectedId = find($refs[listType].$el, '[data-pc-section="item"]')[index].getAttribute('id');

    $fields.focusedOptionIndex = selectedId;
    let _selection;

    if (metaSelection) {
        let metaKey = event.metaKey || event.ctrlKey;

        if (selected && metaKey) {
            _selection = selectionList.filter((val, index) => index !== selectedIndex);
        } else {
            _selection = metaKey ? (selectionList ? [...selectionList] : []) : [];
            _selection.push(item);
        }
    } else {
        if (selected) {
            _selection = selectionList.filter((val, index) => index !== selectedIndex);
        } else {
            _selection = selectionList ? [...selectionList] : [];
            _selection.push(item);
        }
    }

    let newSelection = [...$state.d_selection];

    newSelection[listIndex] = _selection;
    $state.d_selection = newSelection;

    updateSelection(event);
}

function updateListScroll(listElement) {
    const listItems = find(listElement, '[data-pc-section="item"][data-p-selected="true"]');

    if (listItems && listItems.length) {
        switch ($fields.reorderDirection) {
            case 'up':
                scrollInView(listElement, listItems[0]);
                break;

            case 'top':
                listElement.scrollTop = 0;
                break;

            case 'down':
                scrollInView(listElement, listItems[listItems.length - 1]);
                break;

            case 'bottom':
                listElement.scrollTop = listElement.scrollHeight;
                break;

            default:
                break;
        }
    }
}

function initMedia() {
    $fields.media = window.matchMedia(`(max-width: ${props.breakpoint})`);
    $state.viewChanged = $fields.media.matches;
    bindMediaChangeListener();
}

function destroyMedia() {
    unbindMediaChangeListener();
}

function bindMediaChangeListener() {
    if ($fields.media && !$fields.mediaChangeListener) {
        $fields.mediaChangeListener = (event) => {
            $state.viewChanged = event.matches;
        };

        $fields.media.addEventListener('change', $fields.mediaChangeListener);
    }
}

function unbindMediaChangeListener() {
    if ($fields.media && $fields.mediaChangeListener) {
        $fields.media.removeEventListener('change', $fields.mediaChangeListener);
        $fields.mediaChangeListener = null;
    }
}

function createStyle() {
    if (!$fields.styleElement && !isUnstyled.value) {
        $fields.styleElement = document.createElement('style');
        $fields.styleElement.type = 'text/css';
        setAttribute($fields.styleElement, 'nonce', getPrimeVue()?.config?.csp?.nonce);
        document.head.appendChild($fields.styleElement);

        let innerHTML = `
@media screen and (max-width: ${props.breakpoint}) {
    .p-picklist[${$attrSelector}] {
        flex-direction: column;
    }

    .p-picklist[${$attrSelector}] .p-picklist-controls {
        flex-direction: row;
    }
}
`;

        $fields.styleElement.innerHTML = innerHTML;
    }
}

function destroyStyle() {
    if ($fields.styleElement) {
        document.head.removeChild($fields.styleElement);
        $fields.styleElement = null;
    }
}

function moveDisabled(index) {
    return props.disabled ? true : $state.d_selection && (!$state.d_selection[index] || !$state.d_selection[index].length) ? true : false;
}

function moveAllDisabled(list) {
    return props.disabled ? true : isEmpty(instance[list]);
}

register({
    idSource,
    idTarget,
    sourceList,
    targetList,
    moveUpAriaLabel,
    moveTopAriaLabel,
    moveDownAriaLabel,
    moveBottomAriaLabel,
    moveToTargetAriaLabel,
    moveAllToTargetAriaLabel,
    moveToSourceAriaLabel,
    moveAllToSourceAriaLabel,
    updateSelection,
    onChangeSelection,
    onListFocus,
    onListBlur,
    onReorderUpdate,
    onItemDblClick,
    moveUp,
    moveTop,
    moveDown,
    moveBottom,
    moveToTarget,
    moveAllToTarget,
    moveToSource,
    moveAllToSource,
    onItemClick,
    updateListScroll,
    initMedia,
    destroyMedia,
    bindMediaChangeListener,
    unbindMediaChangeListener,
    createStyle,
    destroyStyle,
    moveDisabled,
    moveAllDisabled,
    $fields
});

watch(
    () => props.selection,
    (newValue) => {
        $state.d_selection = newValue;
    }
);
watch(
    () => props.breakpoint,
    () => {
        destroyMedia();
        initMedia();
    }
);

finishSetup();

onMounted(() => {
    if (props.responsive) {
        createStyle();
        initMedia();
    }
});
onUpdated(() => {
    if ($fields.reorderDirection) {
        updateListScroll($refs.sourceList.$el);
        updateListScroll($refs.targetList.$el);
        $fields.reorderDirection = null;
    }
});
onBeforeUnmount(() => {
    destroyStyle();
    destroyMedia();
});
</script>
