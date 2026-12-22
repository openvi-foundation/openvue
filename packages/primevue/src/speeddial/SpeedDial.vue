<template>
    <div :ref="containerRef" :class="containerClass" :style="[style, sx('root')]" v-bind="ptmi('root')">
        <slot name="button" :visible="d_visible" :toggleCallback="onClick">
            <Button
                :class="[cx('pcButton'), buttonClass]"
                :disabled="disabled"
                :aria-expanded="d_visible"
                :aria-haspopup="true"
                :aria-controls="d_visible ? $id + '_list' : undefined"
                :aria-label="ariaLabel"
                :aria-labelledby="ariaLabelledby"
                :unstyled="unstyled"
                @click="onClick($event)"
                @keydown="onTogglerKeydown"
                v-bind="buttonProps"
                :pt="ptm('pcButton')"
            >
                <template #icon="slotProps">
                    <slot name="icon" :visible="d_visible">
                        <component v-if="d_visible && !!hideIcon" :is="hideIcon ? 'span' : 'PlusIcon'" :class="[hideIcon, slotProps.class]" v-bind="ptm('pcButton')['icon']" data-pc-section="icon" />
                        <component v-else :is="showIcon ? 'span' : 'PlusIcon'" :class="[d_visible && !!hideIcon ? hideIcon : showIcon, slotProps.class]" v-bind="ptm('pcButton')['icon']" data-pc-section="icon" />
                    </slot>
                </template>
            </Button>
        </slot>
        <ul :ref="listRef" :id="$id + '_list'" :class="cx('list')" :style="sx('list')" role="menu" tabindex="-1" @focus="onFocus" @blur="onBlur" @keydown="onKeyDown" v-bind="ptm('list')">
            <template v-for="(item, index) of model" :key="index">
                <li
                    v-if="isItemVisible(item)"
                    :id="`${$id}_${index}`"
                    :class="cx('item', { id: `${$id}_${index}`, item })"
                    :style="getItemStyle(index)"
                    role="none"
                    :aria-disabled="isItemDisabled(item)"
                    :data-p-active="isItemActive(`${$id}_${index}`)"
                    :data-p-disabled="isItemDisabled(item) || false"
                    v-bind="getPTOptions(`${$id}_${index}`, 'item')"
                >
                    <template v-if="!$slots.item">
                        <Button
                            v-tooltip:[tooltipOptions]="{ value: item.label, disabled: !tooltipOptions }"
                            :tabindex="-1"
                            role="menuitem"
                            :class="cx('pcAction', { item })"
                            :aria-label="item.label"
                            :disabled="disabled || isItemDisabled(item)"
                            :unstyled="unstyled"
                            @click="onItemClick($event, item)"
                            v-bind="actionButtonProps"
                            :pt="getPTOptions(`${$id}_${index}`, 'pcAction')"
                        >
                            <template v-if="item.icon" #icon="slotProps">
                                <slot name="itemicon" :item="item" :class="slotProps.class">
                                    <span :class="[item.icon, slotProps.class]" v-bind="getPTOptions(`${$id}_${index}`, 'actionIcon')"></span>
                                </slot>
                            </template>
                        </Button>
                    </template>
                    <component v-else :is="$slots.item" :item="item" :onClick="(event) => onItemClick(event, item)" :toggleCallback="(event) => onItemClick(event, item)"></component>
                </li>
            </template>
        </ul>
    </div>
    <Transition name="p-overlay-mask">
        <div v-if="mask && d_visible" :class="[cx('mask'), maskClass]" :style="maskStyle" v-bind="ptm('mask')"></div>
    </Transition>
</template>

<script>
const Math_PI = 3.14159265358979;
</script>

<script setup>
import { $dt } from '@openuxkit/styled';
import { find, findSingle, focus } from '@openuxkit/utils/dom';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import PlusIcon from '@openvue/icons/plus';
import Button from 'openvue/button';
import Ripple from 'openvue/ripple';
import SpeedDialStyle from 'openvue/speeddial/style';
import Tooltip from 'openvue/tooltip';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { speedDialProps, speedDialEmits } from './BaseSpeedDial.js';

defineOptions({ name: 'SpeedDial', inheritAttrs: false, components: { Button, PlusIcon } });

const props = defineProps(speedDialProps);
const $state = reactive({});
const emit = defineEmits(speedDialEmits);
const { cx, ptm, ptmi, sx, $id, register, finishSetup } = useComponent({ name: 'SpeedDial', props, state: $state, style: SpeedDialStyle, provides: ['$pcSpeedDial'] });
Object.assign($state, {
    d_visible: props.visible,
    isItemClicked: false,
    focused: false,
    focusedOptionIndex: -1
});
const { d_visible, isItemClicked, focused, focusedOptionIndex } = toRefs($state);
const $fields = {
    documentClickListener: undefined,
    container: undefined,
    list: undefined
};
const vRipple = toPlatformDirective(Ripple);
const vTooltip = toPlatformDirective(Tooltip);

const containerClass = computed(() => {
    return [cx('root'), props.class];
});
const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : null;
});

function getPTOptions(id, key) {
    return ptm(key, {
        context: {
            active: isItemActive(id),
            hidden: !$state.d_visible
        }
    });
}

function onFocus(event) {
    emit('focus', event);
}

function onBlur(event) {
    $state.focusedOptionIndex = -1;
    emit('blur', event);
}

function onItemClick(e, item) {
    if (isItemDisabled(item)) {
        e.preventDefault();

        return;
    }

    if (item.command) {
        item.command({ originalEvent: e, item });
    }

    hide();

    $state.isItemClicked = true;
    e.preventDefault();
}

function onClick(event) {
    $state.d_visible ? hide() : show();
    $state.isItemClicked = true;
    emit('click', event);
}

function show() {
    $state.d_visible = true;
    emit('show');
}

function hide() {
    $state.d_visible = false;
    emit('hide');
}

function calculateTransitionDelay(index) {
    const length = props.model.length;
    const visible = $state.d_visible;

    return (visible ? index : length - index - 1) * props.transitionDelay;
}

function onTogglerKeydown(event) {
    switch (event.code) {
        case 'ArrowDown':
        case 'ArrowLeft':
            onTogglerArrowDown(event);

            break;

        case 'ArrowUp':
        case 'ArrowRight':
            onTogglerArrowUp(event);

            break;

        case 'Escape':
            onEscapeKey();

            break;

        default:
            break;
    }
}

function onKeyDown(event) {
    switch (event.code) {
        case 'ArrowDown':
            onArrowDown(event);
            break;

        case 'ArrowUp':
            onArrowUp(event);
            break;

        case 'ArrowLeft':
            onArrowLeft(event);
            break;

        case 'ArrowRight':
            onArrowRight(event);
            break;

        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            onEnterKey(event);
            break;

        case 'Escape':
            onEscapeKey(event);
            break;

        case 'Home':
            onHomeKey(event);
            break;

        case 'End':
            onEndKey(event);
            break;

        default:
            break;
    }
}

function onTogglerArrowUp(event) {
    show();
    navigatePrevItem(event);

    event.preventDefault();
}

function onTogglerArrowDown(event) {
    show();
    navigateNextItem(event);

    event.preventDefault();
}

function onEnterKey(event) {
    const items = find($fields.container, '[data-pc-section="item"]');
    const itemIndex = [...items].findIndex((item) => item.id === $state.focusedOptionIndex);
    const buttonEl = findSingle($fields.container, 'button');

    onItemClick(event, props.model[itemIndex]);
    onBlur(event);

    buttonEl && focus(buttonEl);
}

function onEscapeKey() {
    hide();

    const buttonEl = findSingle($fields.container, 'button');

    buttonEl && focus(buttonEl);
}

function onArrowUp(event) {
    if (props.direction === 'down') {
        navigatePrevItem(event);
    } else {
        navigateNextItem(event);
    }
}

function onArrowDown(event) {
    if (props.direction === 'down') {
        navigateNextItem(event);
    } else {
        navigatePrevItem(event);
    }
}

function onArrowLeft(event) {
    const leftValidDirections = ['left', 'up-right', 'down-left'];
    const rightValidDirections = ['right', 'up-left', 'down-right'];

    if (leftValidDirections.includes(props.direction)) {
        navigateNextItem(event);
    } else if (rightValidDirections.includes(props.direction)) {
        navigatePrevItem(event);
    } else {
        navigatePrevItem(event);
    }
}

function onArrowRight(event) {
    const leftValidDirections = ['left', 'up-right', 'down-left'];
    const rightValidDirections = ['right', 'up-left', 'down-right'];

    if (leftValidDirections.includes(props.direction)) {
        navigatePrevItem(event);
    } else if (rightValidDirections.includes(props.direction)) {
        navigateNextItem(event);
    } else {
        navigateNextItem(event);
    }
}

function onEndKey(event) {
    event.preventDefault();

    $state.focusedOptionIndex = -1;
    navigatePrevItem(event);
}

function onHomeKey(event) {
    event.preventDefault();

    $state.focusedOptionIndex = -1;
    navigateNextItem(event);
}

function navigateNextItem(event) {
    const optionIndex = findNextOptionIndex($state.focusedOptionIndex);

    changeFocusedOptionIndex(optionIndex);

    event.preventDefault();
}

function navigatePrevItem(event) {
    const optionIndex = findPrevOptionIndex($state.focusedOptionIndex);

    changeFocusedOptionIndex(optionIndex);

    event.preventDefault();
}

function changeFocusedOptionIndex(index) {
    const items = find($fields.container, '[data-pc-section="item"]');
    const filteredItems = [...items].filter((item) => item.getAttribute('data-p-disabled') !== 'true');

    if (filteredItems[index]) {
        $state.focusedOptionIndex = filteredItems[index].getAttribute('id');
        const buttonEl = findSingle(filteredItems[index], '[type="button"]');

        buttonEl && focus(buttonEl);
    }
}

function findPrevOptionIndex(index) {
    const items = find($fields.container, '[data-pc-section="item"]');
    const filteredItems = [...items].filter((item) => item.getAttribute('data-p-disabled') !== 'true');
    const newIndex = index === -1 ? filteredItems[filteredItems.length - 1].id : index;
    let matchedOptionIndex = filteredItems.findIndex((link) => link.getAttribute('id') === newIndex);

    matchedOptionIndex = index === -1 ? filteredItems.length - 1 : matchedOptionIndex - 1;

    return matchedOptionIndex;
}

function findNextOptionIndex(index) {
    const items = find($fields.container, '[data-pc-section="item"]');
    const filteredItems = [...items].filter((item) => item.getAttribute('data-p-disabled') !== 'true');
    const newIndex = index === -1 ? filteredItems[0].id : index;
    let matchedOptionIndex = filteredItems.findIndex((link) => link.getAttribute('id') === newIndex);

    matchedOptionIndex = index === -1 ? 0 : matchedOptionIndex + 1;

    return matchedOptionIndex;
}

function calculatePointStyle(index) {
    const type = props.type;

    if (type !== 'linear') {
        const length = props.model.length;
        const radius = props.radius || length * 20;

        if (type === 'circle') {
            const step = (2 * Math_PI) / length;

            return {
                left: `calc(${radius * Math.cos(step * index)}px + ${$dt('item.diff.x', '0px').variable})`,
                top: `calc(${radius * Math.sin(step * index)}px + ${$dt('item.diff.y', '0px').variable})`
            };
        } else if (type === 'semi-circle') {
            const direction = props.direction;
            const step = Math_PI / (length - 1);
            const x = `calc(${radius * Math.cos(step * index)}px + ${$dt('item.diff.x', '0px').variable})`;
            const y = `calc(${radius * Math.sin(step * index)}px + ${$dt('item.diff.y', '0px').variable})`;

            if (direction === 'up') {
                return { left: x, bottom: y };
            } else if (direction === 'down') {
                return { left: x, top: y };
            } else if (direction === 'left') {
                return { right: y, top: x };
            } else if (direction === 'right') {
                return { left: y, top: x };
            }
        } else if (type === 'quarter-circle') {
            const direction = props.direction;
            const step = Math_PI / (2 * (length - 1));
            const x = `calc(${radius * Math.cos(step * index)}px + ${$dt('item.diff.x', '0px').variable})`;
            const y = `calc(${radius * Math.sin(step * index)}px + ${$dt('item.diff.y', '0px').variable})`;

            if (direction === 'up-left') {
                return { right: x, bottom: y };
            } else if (direction === 'up-right') {
                return { left: x, bottom: y };
            } else if (direction === 'down-left') {
                return { right: y, top: x };
            } else if (direction === 'down-right') {
                return { left: y, top: x };
            }
        }
    }

    return {};
}

function getItemStyle(index) {
    const transitionDelay = calculateTransitionDelay(index);
    const pointStyle = calculatePointStyle(index);

    return {
        transitionDelay: `${transitionDelay}ms`,
        ...pointStyle
    };
}

function bindDocumentClickListener() {
    if (!$fields.documentClickListener) {
        $fields.documentClickListener = (event) => {
            if ($state.d_visible && isOutsideClicked(event)) {
                hide();
            }

            $state.isItemClicked = false;
        };

        document.addEventListener('click', $fields.documentClickListener);
    }
}

function unbindDocumentClickListener() {
    if ($fields.documentClickListener) {
        document.removeEventListener('click', $fields.documentClickListener);
        $fields.documentClickListener = null;
    }
}

function isOutsideClicked(event) {
    return $fields.container && !($fields.container.isSameNode(event.target) || $fields.container.contains(event.target) || $state.isItemClicked);
}

function isItemVisible(item) {
    return typeof item.visible === 'function' ? item.visible() : item.visible !== false;
}

function isItemDisabled(item) {
    return typeof item.disabled === 'function' ? item.disabled() : !!item.disabled;
}

function isItemActive(id) {
    return id === focusedOptionId.value;
}

function containerRef(el) {
    $fields.container = el;
}

function listRef(el) {
    $fields.list = el;
}

register({
    containerClass,
    focusedOptionId,
    getPTOptions,
    onFocus,
    onBlur,
    onItemClick,
    onClick,
    show,
    hide,
    calculateTransitionDelay,
    onTogglerKeydown,
    onKeyDown,
    onTogglerArrowUp,
    onTogglerArrowDown,
    onEnterKey,
    onEscapeKey,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onEndKey,
    onHomeKey,
    navigateNextItem,
    navigatePrevItem,
    changeFocusedOptionIndex,
    findPrevOptionIndex,
    findNextOptionIndex,
    calculatePointStyle,
    getItemStyle,
    bindDocumentClickListener,
    unbindDocumentClickListener,
    isOutsideClicked,
    isItemVisible,
    isItemDisabled,
    isItemActive,
    containerRef,
    listRef,
    $fields
});

watch(
    () => props.visible,
    (newValue) => {
        $state.d_visible = newValue;
    }
);

finishSetup();

onMounted(() => {
    if (props.type !== 'linear') {
        const button = findSingle($fields.container, '[data-pc-name="pcbutton"]');
        const firstItem = findSingle($fields.list, '[data-pc-section="item"]');

        if (button && firstItem) {
            const wDiff = Math.abs(button.offsetWidth - firstItem.offsetWidth);
            const hDiff = Math.abs(button.offsetHeight - firstItem.offsetHeight);

            $fields.list.style.setProperty($dt('item.diff.x').name, `${wDiff / 2}px`);
            $fields.list.style.setProperty($dt('item.diff.y').name, `${hDiff / 2}px`);
        }
    }

    if (props.hideOnClickOutside) {
        bindDocumentClickListener();
    }
});
onBeforeUnmount(() => {
    unbindDocumentClickListener();
});

defineExpose({ show, hide });
</script>
