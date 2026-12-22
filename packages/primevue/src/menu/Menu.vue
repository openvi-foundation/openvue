<template>
    <Portal :appendTo="appendTo" :disabled="!popup">
        <transition name="p-anchored-overlay" @enter="onEnter" @leave="onLeave" @after-leave="onAfterLeave" v-bind="ptm('transition')">
            <div v-if="popup ? overlayVisible : true" :ref="containerRef" :id="$id" :class="cx('root')" @click="onOverlayClick" :data-p="dataP" v-bind="ptmi('root')">
                <div v-if="$slots.start" :class="cx('start')" v-bind="ptm('start')">
                    <slot name="start"></slot>
                </div>
                <ul
                    :ref="listRef"
                    :id="$id + '_list'"
                    :class="cx('list')"
                    role="menu"
                    :tabindex="tabindex"
                    :aria-activedescendant="focused ? focusedOptionId : undefined"
                    :aria-label="ariaLabel"
                    :aria-labelledby="ariaLabelledby"
                    @focus="onListFocus"
                    @blur="onListBlur"
                    @keydown="onListKeyDown"
                    v-bind="ptm('list')"
                >
                    <template v-for="(item, i) of model" :key="label(item) + i.toString()">
                        <template v-if="item.items && visible(item) && !item.separator">
                            <li v-if="item.items" :id="$id + '_' + i" :class="[cx('submenuLabel'), item.class]" role="none" v-bind="ptm('submenuLabel')">
                                <!--TODO: submenuheader deprecated since v4.0. Use submenulabel-->
                                <slot :name="$slots.submenulabel ? 'submenulabel' : 'submenuheader'" :item="item">{{ label(item) }}</slot>
                            </li>
                            <template v-for="(child, j) of item.items" :key="child.label + i + '_' + j">
                                <PVMenuitem
                                    v-if="visible(child) && !child.separator"
                                    :id="$id + '_' + i + '_' + j"
                                    :item="child"
                                    :templates="$slots"
                                    :focusedOptionId="focusedOptionId"
                                    :unstyled="unstyled"
                                    @item-click="itemClick"
                                    @item-mousemove="itemMouseMove"
                                    :pt="pt"
                                />
                                <li v-else-if="visible(child) && child.separator" :key="'separator' + i + j" :class="[cx('separator'), item.class]" :style="child.style" role="separator" v-bind="ptm('separator')"></li>
                            </template>
                        </template>
                        <li v-else-if="visible(item) && item.separator" :key="'separator' + i.toString()" :class="[cx('separator'), item.class]" :style="item.style" role="separator" v-bind="ptm('separator')"></li>
                        <PVMenuitem
                            v-else
                            :key="label(item) + i.toString()"
                            :id="$id + '_' + i"
                            :item="item"
                            :index="i"
                            :templates="$slots"
                            :focusedOptionId="focusedOptionId"
                            :unstyled="unstyled"
                            @item-click="itemClick"
                            @item-mousemove="itemMouseMove"
                            :pt="pt"
                        />
                    </template>
                </ul>
                <div v-if="$slots.end" :class="cx('end')" v-bind="ptm('end')">
                    <slot name="end"></slot>
                </div>
            </div>
        </transition>
    </Portal>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { absolutePosition, addStyle, find, findSingle, focus, getOuterWidth, isTouchDevice } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useRootElement } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import MenuStyle from 'openvue/menu/style';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { menuProps, menuEmits } from './BaseMenu.js';
import Menuitem from './Menuitem.vue';

defineOptions({ name: 'Menu', inheritAttrs: false, components: { PVMenuitem: Menuitem, Portal } });

const props = defineProps(menuProps);
const $state = reactive({});
const emit = defineEmits(menuEmits);
const { cx, ptm, ptmi, $id, getPrimeVue, finishSetup } = useComponent({ name: 'Menu', props, state: $state, style: MenuStyle, provides: ['$pcMenu'] });
Object.assign($state, {
    overlayVisible: false,
    focused: false,
    focusedOptionIndex: -1,
    selectedOptionIndex: -1
});
const { overlayVisible, focused, focusedOptionIndex, selectedOptionIndex } = toRefs($state);
const $el = useRootElement();
const $fields = {
    target: undefined,
    outsideClickListener: undefined,
    scrollHandler: undefined,
    resizeListener: undefined,
    container: undefined,
    list: undefined
};

const focusedOptionId = computed(() => {
    return $state.focusedOptionIndex !== -1 ? $state.focusedOptionIndex : null;
});
const dataP = computed(() => {
    return cn({
        popup: props.popup
    });
});

function itemClick(event) {
    const item = event.item;

    if (disabled(item)) {
        return;
    }

    if (item.command) {
        item.command(event);
    }

    if ($state.overlayVisible) hide();

    if (!props.popup && $state.focusedOptionIndex !== event.id) {
        $state.focusedOptionIndex = event.id;
    }
}

function itemMouseMove(event) {
    if ($state.focused) {
        $state.focusedOptionIndex = event.id;
    }
}

function onListFocus(event) {
    $state.focused = true;
    !props.popup && changeFocusedOptionIndex(0);

    emit('focus', event);
}

function onListBlur(event) {
    $state.focused = false;
    $state.focusedOptionIndex = -1;
    emit('blur', event);
}

function onListKeyDown(event) {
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

        case 'Enter':
        case 'NumpadEnter':
            onEnterKey(event);
            break;

        case 'Space':
            onSpaceKey(event);
            break;

        case 'Escape':
            if (props.popup) {
                focus($fields.target);
                hide();
            }

        case 'Tab':
            $state.overlayVisible && hide();
            break;

        default:
            break;
    }
}

function onArrowDownKey(event) {
    const optionIndex = findNextOptionIndex($state.focusedOptionIndex);

    changeFocusedOptionIndex(optionIndex);
    event.preventDefault();
}

function onArrowUpKey(event) {
    if (event.altKey && props.popup) {
        focus($fields.target);
        hide();
        event.preventDefault();
    } else {
        const optionIndex = findPrevOptionIndex($state.focusedOptionIndex);

        changeFocusedOptionIndex(optionIndex);
        event.preventDefault();
    }
}

function onHomeKey(event) {
    changeFocusedOptionIndex(0);
    event.preventDefault();
}

function onEndKey(event) {
    changeFocusedOptionIndex(find($fields.container, 'li[data-pc-section="item"][data-p-disabled="false"]').length - 1);
    event.preventDefault();
}

function onEnterKey(event) {
    const element = findSingle($fields.list, `li[id="${`${$state.focusedOptionIndex}`}"]`);
    const anchorElement = element && findSingle(element, 'a[data-pc-section="itemlink"]');

    props.popup && focus($fields.target);
    anchorElement ? anchorElement.click() : element && element.click();

    event.preventDefault();
}

function onSpaceKey(event) {
    onEnterKey(event);
}

function findNextOptionIndex(index) {
    const links = find($fields.container, 'li[data-pc-section="item"][data-p-disabled="false"]');
    const matchedOptionIndex = [...links].findIndex((link) => link.id === index);

    return matchedOptionIndex > -1 ? matchedOptionIndex + 1 : 0;
}

function findPrevOptionIndex(index) {
    const links = find($fields.container, 'li[data-pc-section="item"][data-p-disabled="false"]');
    const matchedOptionIndex = [...links].findIndex((link) => link.id === index);

    return matchedOptionIndex > -1 ? matchedOptionIndex - 1 : 0;
}

function changeFocusedOptionIndex(index) {
    const links = find($fields.container, 'li[data-pc-section="item"][data-p-disabled="false"]');
    let order = index >= links.length ? links.length - 1 : index < 0 ? 0 : index;

    order > -1 && ($state.focusedOptionIndex = links[order].getAttribute('id'));
}

function toggle(event, target) {
    if ($state.overlayVisible) hide();
    else show(event, target);
}

function show(event, target) {
    $state.overlayVisible = true;
    $fields.target = target ?? event.currentTarget;
}

function hide() {
    $state.overlayVisible = false;
    $fields.target = null;
}

function onEnter(el) {
    addStyle(el, { position: 'absolute', top: '0' });
    alignOverlay();
    bindOutsideClickListener();
    bindResizeListener();
    bindScrollListener();

    if (props.autoZIndex) {
        ZIndex.set('menu', el, props.baseZIndex || getPrimeVue().config.zIndex.menu);
    }

    if (props.popup) {
        focus($fields.list);
        OverlayRegistry.register(el, $fields.target || $el.value);
    }

    emit('show');
}

function onLeave(el) {
    OverlayRegistry.unregister(el);
    unbindOutsideClickListener();
    unbindResizeListener();
    unbindScrollListener();
    emit('hide');
}

function onAfterLeave(el) {
    if (props.autoZIndex) {
        ZIndex.clear(el);
    }
}

function alignOverlay() {
    absolutePosition($fields.container, $fields.target);
    const targetWidth = getOuterWidth($fields.target);

    if (targetWidth > getOuterWidth($fields.container)) {
        $fields.container.style.minWidth = getOuterWidth($fields.target) + 'px';
    }
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            const isOutsideContainer = $fields.container && !$fields.container.contains(event.target);
            const isOutsideTarget = !($fields.target && ($fields.target === event.target || $fields.target.contains(event.target)));

            if ($state.overlayVisible && isOutsideContainer && isOutsideTarget) {
                hide();
            } else if (!props.popup && isOutsideContainer && isOutsideTarget) {
                $state.focusedOptionIndex = -1;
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
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($fields.target, () => {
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

function visible(item) {
    return typeof item.visible === 'function' ? item.visible() : item.visible !== false;
}

function disabled(item) {
    return typeof item.disabled === 'function' ? item.disabled() : item.disabled;
}

function label(item) {
    return typeof item.label === 'function' ? item.label() : item.label;
}

function onOverlayClick(event) {
    OverlayEventBus.emit('overlay-click', {
        originalEvent: event,
        target: $fields.target
    });
}

function containerRef(el) {
    $fields.container = el;
}

function listRef(el) {
    $fields.list = el;
}

finishSetup({
    focusedOptionId,
    dataP,
    itemClick,
    itemMouseMove,
    onListFocus,
    onListBlur,
    onListKeyDown,
    onArrowDownKey,
    onArrowUpKey,
    onHomeKey,
    onEndKey,
    onEnterKey,
    onSpaceKey,
    findNextOptionIndex,
    findPrevOptionIndex,
    changeFocusedOptionIndex,
    toggle,
    show,
    hide,
    onEnter,
    onLeave,
    onAfterLeave,
    alignOverlay,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    visible,
    disabled,
    label,
    onOverlayClick,
    containerRef,
    listRef,
    $fields
});

onMounted(() => {
    if (!props.popup) {
        bindResizeListener();
        bindOutsideClickListener();
    }
});
onBeforeUnmount(() => {
    unbindResizeListener();
    unbindOutsideClickListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    $fields.target = null;

    if ($fields.container && props.autoZIndex) {
        ZIndex.clear($fields.container);
    }

    OverlayRegistry.unregister($fields.container);
    $fields.container = null;
});
defineExpose({ toggle, show, hide });
</script>
