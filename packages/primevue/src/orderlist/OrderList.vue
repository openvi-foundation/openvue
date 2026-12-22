<template>
    <div :class="cx('root')" v-bind="ptmi('root')">
        <div :class="cx('controls')" v-bind="ptm('controls')">
            <slot name="controlsstart"></slot>
            <Button @click="moveUp" :aria-label="moveUpAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveUpButtonProps }" :pt="ptm('pcMoveUpButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="moveupicon">
                        <AngleUpIcon v-bind="ptm('pcMoveUpButton')['icon']" data-pc-section="moveupicon" />
                    </slot>
                </template>
            </Button>
            <Button @click="moveTop" :aria-label="moveTopAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveTopButtonProps }" :pt="ptm('pcMoveTopButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movetopicon">
                        <AngleDoubleUpIcon v-bind="ptm('pcMoveTopButton')['icon']" data-pc-section="movetopicon" />
                    </slot>
                </template>
            </Button>
            <Button @click="moveDown" :aria-label="moveDownAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveDownButtonProps }" :pt="ptm('pcMoveDownButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movedownicon">
                        <AngleDownIcon v-bind="ptm('pcMoveDownButton')['icon']" data-pc-section="movedownicon" />
                    </slot>
                </template>
            </Button>
            <Button @click="moveBottom" :aria-label="moveBottomAriaLabel" :disabled="moveDisabled()" v-bind="{ ...buttonProps, ...moveBottomButtonProps }" :pt="ptm('pcMoveBottomButton')" :unstyled="unstyled">
                <template #icon>
                    <slot name="movebottomicon">
                        <AngleDoubleDownIcon v-bind="ptm('pcMoveBottomButton')['icon']" data-pc-section="movebottomicon" />
                    </slot>
                </template>
            </Button>
            <slot name="controlsend"></slot>
        </div>
        <Listbox
            ref="listbox"
            :id="$id"
            :modelValue="d_selection"
            :options="modelValue"
            multiple
            :metaKeySelection="metaKeySelection"
            :listStyle="listStyle"
            :scrollHeight="scrollHeight"
            :tabindex="tabindex"
            :dataKey="dataKey"
            :autoOptionFocus="autoOptionFocus"
            :focusOnHover="focusOnHover"
            :striped="striped"
            :disabled="disabled"
            :ariaLabel="ariaLabel"
            :ariaLabelledby="ariaLabelledby"
            :pt="ptm('pcListbox')"
            :unstyled="unstyled"
            @focus="onListFocus"
            @blur="onListBlur"
            @change="onChangeSelection"
        >
            <template v-if="$slots.header" #header>
                <slot name="header"></slot>
            </template>
            <template #option="{ option, selected, index }">
                <slot :name="$slots.option ? 'option' : 'item'" :item="option" :option="option" :selected="selected" :index="index" />
            </template>
            <!-- //TODO: item slot deprecated since v4.0. Use option slot. -->
        </Listbox>
    </div>
</template>

<script setup>
import { find, findSingle, scrollInView, setAttribute } from '@openuxkit/utils/dom';
import { findIndexInList, isNotEmpty } from '@openuxkit/utils/object';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import AngleDoubleDownIcon from '@openvue/icons/angledoubledown';
import AngleDoubleUpIcon from '@openvue/icons/angledoubleup';
import AngleDownIcon from '@openvue/icons/angledown';
import AngleUpIcon from '@openvue/icons/angleup';
import Button from 'openvue/button';
import Listbox from 'openvue/listbox';
import OrderListStyle from 'openvue/orderlist/style';
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs } from 'vue';
import { orderListProps, orderListEmits } from './BaseOrderList.js';

defineOptions({ name: 'OrderList', inheritAttrs: false, components: { Listbox, Button, AngleUpIcon, AngleDownIcon, AngleDoubleUpIcon, AngleDoubleDownIcon } });

const props = defineProps(orderListProps);
const $state = reactive({});
const emit = defineEmits(orderListEmits);
const { cx, ptm, ptmi, isUnstyled, $id, $attrSelector, getPrimeVue, finishSetup } = useComponent({ name: 'OrderList', props, state: $state, style: OrderListStyle, provides: ['$pcOrderList'] });
Object.assign($state, {
    d_selection: props.selection
});
const { d_selection } = toRefs($state);
const $refs = useTemplateRefs(['listbox']);
const $fields = {
    itemTouched: undefined,
    reorderDirection: undefined,
    styleElement: undefined,
    list: undefined
};
const vRipple = toPlatformDirective(Ripple);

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
const hasSelectedOption = computed(() => {
    return isNotEmpty($state.d_selection);
});

function updateSelection(event) {
    emit('update:selection', $state.d_selection);
    emit('selection-change', {
        originalEvent: event,
        value: $state.d_selection
    });
}

function onChangeSelection(params) {
    $state.d_selection = params.value;
    updateSelection(params.event);
}

function onListFocus(event) {
    emit('focus', event);
}

function onListBlur(event) {
    emit('blur', event);
}

function onReorderUpdate(event, value) {
    emit('update:modelValue', value);
    emit('reorder', {
        originalEvent: event,
        value: value,
        direction: $fields.reorderDirection
    });
}

function moveUp(event) {
    if ($state.d_selection) {
        let value = [...props.modelValue];

        for (let i = 0; i < $state.d_selection.length; i++) {
            let selectedItem = $state.d_selection[i];
            let selectedItemIndex = findIndexInList(selectedItem, value);

            if (selectedItemIndex !== 0) {
                let movedItem = value[selectedItemIndex];
                let temp = value[selectedItemIndex - 1];

                value[selectedItemIndex - 1] = movedItem;
                value[selectedItemIndex] = temp;
            } else {
                break;
            }
        }

        $fields.reorderDirection = 'up';
        onReorderUpdate(event, value);
    }
}

function moveTop(event) {
    if ($state.d_selection) {
        let value = [...props.modelValue];

        for (let i = 0; i < $state.d_selection.length; i++) {
            let selectedItem = $state.d_selection[i];
            let selectedItemIndex = findIndexInList(selectedItem, value);

            if (selectedItemIndex !== 0) {
                let movedItem = value.splice(selectedItemIndex, 1)[0];

                value.unshift(movedItem);
            } else {
                break;
            }
        }

        $fields.reorderDirection = 'top';
        onReorderUpdate(event, value);
    }
}

function moveDown(event) {
    if ($state.d_selection) {
        let value = [...props.modelValue];

        for (let i = $state.d_selection.length - 1; i >= 0; i--) {
            let selectedItem = $state.d_selection[i];
            let selectedItemIndex = findIndexInList(selectedItem, value);

            if (selectedItemIndex !== value.length - 1) {
                let movedItem = value[selectedItemIndex];
                let temp = value[selectedItemIndex + 1];

                value[selectedItemIndex + 1] = movedItem;
                value[selectedItemIndex] = temp;
            } else {
                break;
            }
        }

        $fields.reorderDirection = 'down';
        onReorderUpdate(event, value);
    }
}

function moveBottom(event) {
    if ($state.d_selection) {
        let value = [...props.modelValue];

        for (let i = $state.d_selection.length - 1; i >= 0; i--) {
            let selectedItem = $state.d_selection[i];
            let selectedItemIndex = findIndexInList(selectedItem, value);

            if (selectedItemIndex !== value.length - 1) {
                let movedItem = value.splice(selectedItemIndex, 1)[0];

                value.push(movedItem);
            } else {
                break;
            }
        }

        $fields.reorderDirection = 'bottom';
        onReorderUpdate(event, value);
    }
}

function updateListScroll() {
    $fields.list = findSingle($refs.listbox.$el, '[data-pc-section="list"]');

    const listItems = find($fields.list, '[data-pc-section="item"][data-p-selected="true"]');

    if (listItems && listItems.length) {
        switch ($fields.reorderDirection) {
            case 'up':
                scrollInView($fields.list, listItems[0]);
                break;

            case 'top':
                $fields.list.scrollTop = 0;
                break;

            case 'down':
                scrollInView($fields.list, listItems[listItems.length - 1]);
                break;

            case 'bottom':
                $fields.list.scrollTop = $fields.list.scrollHeight;
                break;

            default:
                break;
        }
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
    .p-orderlist[${$attrSelector}] {
        flex-direction: column;
    }

    .p-orderlist[${$attrSelector}] .p-orderlist-controls {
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

function moveDisabled() {
    return props.disabled ? true : !$state.d_selection || !$state.d_selection.length ? true : false;
}

finishSetup({
    moveUpAriaLabel,
    moveTopAriaLabel,
    moveDownAriaLabel,
    moveBottomAriaLabel,
    hasSelectedOption,
    updateSelection,
    onChangeSelection,
    onListFocus,
    onListBlur,
    onReorderUpdate,
    moveUp,
    moveTop,
    moveDown,
    moveBottom,
    updateListScroll,
    createStyle,
    destroyStyle,
    moveDisabled,
    $fields
});

onMounted(() => {
    if (props.responsive) {
        createStyle();
    }
});
onUpdated(() => {
    if ($fields.reorderDirection) {
        updateListScroll();
        $fields.reorderDirection = null;
    }
});
onBeforeUnmount(() => {
    destroyStyle();
});
</script>
