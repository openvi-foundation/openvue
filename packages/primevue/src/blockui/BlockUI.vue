<template>
    <div ref="container" :class="cx('root')" :aria-busy="isBlocked" v-bind="ptmi('root')">
        <slot></slot>
    </div>
</template>

<script setup>
import { addClass, createElement, hasCSSAnimation, remove } from '@openuxkit/utils/dom';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import BlockUIStyle from 'openvue/blockui/style';
import { blockBodyScroll, unblockBodyScroll } from 'openvue/utils';
import { onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue';
import { blockUIProps, blockUIEmits } from './BaseBlockUI.js';

defineOptions({ name: 'BlockUI', inheritAttrs: false });

const props = defineProps(blockUIProps);
const $state = reactive({});
const emit = defineEmits(blockUIEmits);
const { cx, ptm, ptmi, isUnstyled, getPrimeVue, register, finishSetup } = useComponent({ name: 'BlockUI', props, state: $state, style: BlockUIStyle, provides: ['$pcBlockUI'] });
Object.assign($state, {
    isBlocked: false
});
const { isBlocked } = toRefs($state);
const $refs = useTemplateRefs(['container']);
const $fields = {
    mask: undefined
};

function block() {
    if ($fields.mask) {
        ZIndex.clear($fields.mask);
        remove($fields.mask);
        $fields.mask = null;
    }

    let styleClass = 'p-blockui-mask p-overlay-mask p-overlay-mask-enter-active';

    if (props.fullScreen) {
        styleClass += ' p-blockui-mask-document';

        $fields.mask = createElement('div', {
            style: {
                position: 'fixed',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%'
            },
            class: !isUnstyled.value && styleClass,
            'p-bind': ptm('mask')
        });

        document.body.appendChild($fields.mask);
        blockBodyScroll();
        document.activeElement.blur();
    } else {
        $fields.mask = createElement('div', {
            style: {
                position: 'absolute',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%'
            },
            class: !isUnstyled.value && styleClass,
            'p-bind': ptm('mask')
        });
        $refs.container.appendChild($fields.mask);
    }

    if (props.autoZIndex) {
        ZIndex.set('modal', $fields.mask, props.baseZIndex || getPrimeVue().config.zIndex.modal);
    }

    $state.isBlocked = true;
    emit('block');
}

function unblock() {
    const mask = $fields.mask;

    $state.isBlocked = false;

    if (mask) {
        mask.style.pointerEvents = 'none';
        !isUnstyled.value && addClass(mask, 'p-overlay-mask-leave-active');

        const handleAnimationEnd = () => {
            clearTimeout(fallbackTimer);
            mask.removeEventListener('animationend', handleAnimationEnd);
            mask.removeEventListener('webkitAnimationEnd', handleAnimationEnd);
            removeMask(mask);
        };

        const fallbackTimer = setTimeout(() => {
            removeMask(mask);
        }, 300);

        if (hasCSSAnimation(mask) > 0) {
            mask.addEventListener('animationend', handleAnimationEnd);
            mask.addEventListener('webkitAnimationEnd', handleAnimationEnd);
        }
    } else {
        removeMask();
    }
}

function removeMask(mask = $fields.mask) {
    if (mask && mask !== $fields.mask) return;

    if (mask) {
        ZIndex.clear(mask);
        remove(mask);

        if (props.fullScreen) {
            unblockBodyScroll();
        }

        $fields.mask = null;
    }

    $state.isBlocked = false;
    emit('unblock');
}

register({ block, unblock, removeMask, $fields });

watch(
    () => props.blocked,
    (newValue) => {
        if (newValue === true) block();
        else unblock();
    }
);

finishSetup();

onMounted(() => {
    if (props.blocked) {
        block();
    }
});
onBeforeUnmount(() => {
    if ($fields.mask) {
        ZIndex.clear($fields.mask);
        remove($fields.mask);

        if (props.fullScreen) {
            unblockBodyScroll();
        }

        $fields.mask = null;
    }
});
</script>
