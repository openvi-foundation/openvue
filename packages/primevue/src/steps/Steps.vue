<template>
    <nav :id="id" :class="cx('root')" v-bind="ptmi('root')">
        <ol ref="list" :class="cx('list')" v-bind="ptm('list')">
            <template v-for="(item, index) of model" :key="label(item) + '_' + index.toString()">
                <li
                    v-if="visible(item)"
                    :class="[cx('item', { item, index }), item.class]"
                    :style="item.style"
                    :aria-current="isActive(index) ? 'step' : undefined"
                    @click="onItemClick($event, item, index)"
                    @keydown="onItemKeydown($event, item, index)"
                    v-bind="getPTOptions('item', item, index)"
                    :data-p-active="isActive(index)"
                    :data-p-disabled="isItemDisabled(item, index)"
                >
                    <template v-if="!$slots.item">
                        <span :class="cx('itemLink')" v-bind="getPTOptions('itemLink', item, index)">
                            <span :class="cx('itemNumber')" v-bind="getPTOptions('itemNumber', item, index)">{{ index + 1 }}</span>
                            <span :class="cx('itemLabel')" v-bind="getPTOptions('itemLabel', item, index)">{{ label(item) }}</span>
                        </span>
                    </template>
                    <component v-else :is="$slots.item" :item="item" :index="index" :active="index === d_activeStep" :label="label(item)" :props="getMenuItemProps(item, index)"></component>
                </li>
            </template>
        </ol>
    </nav>
</template>

<script setup>
import { findSingle, find } from '@openuxkit/utils/dom';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import StepsStyle from 'openvue/steps/style';
import { mergeProps, onMounted, reactive, toRefs, watch } from 'vue';
import { stepsProps, stepsEmits } from './BaseSteps.js';

defineOptions({ name: 'Steps', inheritAttrs: false });

const props = defineProps(stepsProps);
const $state = reactive({});
const emit = defineEmits(stepsEmits);
const { cx, ptm, ptmi, register, finishSetup } = useComponent({ name: 'Steps', props, state: $state, style: StepsStyle, provides: ['$pcSteps'] });
Object.assign($state, {
    d_activeStep: props.activeStep
});
const { d_activeStep } = toRefs($state);
const $refs = useTemplateRefs(['list']);

function getPTOptions(key, item, index) {
    return ptm(key, {
        context: {
            item,
            index,
            active: isActive(index),
            disabled: isItemDisabled(item, index)
        }
    });
}

function onItemClick(event, item, index) {
    if (disabled(item) || props.readonly) {
        event.preventDefault();

        return;
    }

    if (item.command) {
        item.command({
            originalEvent: event,
            item: item
        });
    }

    if (index !== $state.d_activeStep) {
        $state.d_activeStep = index;
        emit('update:activeStep', $state.d_activeStep);
    }

    emit('step-change', {
        originalEvent: event,
        index: index
    });
}

function onItemKeydown(event, item) {
    switch (event.code) {
        case 'ArrowRight': {
            navigateToNextItem(event.target);
            event.preventDefault();
            break;
        }

        case 'ArrowLeft': {
            navigateToPrevItem(event.target);
            event.preventDefault();
            break;
        }

        case 'Home': {
            navigateToFirstItem(event.target);
            event.preventDefault();
            break;
        }

        case 'End': {
            navigateToLastItem(event.target);
            event.preventDefault();
            break;
        }

        case 'Tab':
            //no op
            break;

        case 'Enter':
        case 'NumpadEnter':

        case 'Space': {
            onItemClick(event, item);
            event.preventDefault();
            break;
        }

        default:
            break;
    }
}

function navigateToNextItem(target) {
    const nextItem = findNextItem(target);

    nextItem && setFocusToMenuitem(target, nextItem);
}

function navigateToPrevItem(target) {
    const prevItem = findPrevItem(target);

    prevItem && setFocusToMenuitem(target, prevItem);
}

function navigateToFirstItem(target) {
    const firstItem = findFirstItem(target);

    firstItem && setFocusToMenuitem(target, firstItem);
}

function navigateToLastItem(target) {
    const lastItem = findLastItem(target);

    lastItem && setFocusToMenuitem(target, lastItem);
}

function findNextItem(item) {
    const nextItem = item.parentElement.nextElementSibling;

    return nextItem ? nextItem.children[0] : null;
}

function findPrevItem(item) {
    const prevItem = item.parentElement.previousElementSibling;

    return prevItem ? prevItem.children[0] : null;
}

function findFirstItem() {
    const firstSibling = findSingle($refs.list, '[data-pc-section="item"]');

    return firstSibling ? firstSibling.children[0] : null;
}

function findLastItem() {
    const siblings = find($refs.list, '[data-pc-section="item"]');

    return siblings ? siblings[siblings.length - 1].children[0] : null;
}

function setFocusToMenuitem(target, focusableItem) {
    target.tabIndex = '-1';
    focusableItem.tabIndex = '0';
    focusableItem.focus();
}

function isActive(index) {
    return index === $state.d_activeStep;
}

function isItemDisabled(item, index) {
    return disabled(item) || (props.readonly && !isActive(index));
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

function getMenuItemProps(item, index) {
    return {
        action: mergeProps(
            {
                class: cx('itemLink'),
                onClick: ($event) => onItemClick($event, item),
                onKeyDown: ($event) => onItemKeydown($event, item)
            },
            getPTOptions('itemLink', item, index)
        ),
        step: mergeProps(
            {
                class: cx('itemNumber')
            },
            getPTOptions('itemNumber', item, index)
        ),
        label: mergeProps(
            {
                class: cx('itemLabel')
            },
            getPTOptions('itemLabel', item, index)
        )
    };
}

register({
    getPTOptions,
    onItemClick,
    onItemKeydown,
    navigateToNextItem,
    navigateToPrevItem,
    navigateToFirstItem,
    navigateToLastItem,
    findNextItem,
    findPrevItem,
    findFirstItem,
    findLastItem,
    setFocusToMenuitem,
    isActive,
    isItemDisabled,
    visible,
    disabled,
    label,
    getMenuItemProps
});

watch(
    () => props.activeStep,
    (newValue) => {
        $state.d_activeStep = newValue;
    }
);

finishSetup();

onMounted(() => {
    const firstItem = findFirstItem();

    firstItem && (firstItem.tabIndex = '0');
});
</script>
