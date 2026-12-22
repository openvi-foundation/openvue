<template>
    <Portal>
        <div ref="container" :class="cx('root')" :style="sx('root', true, { position })" :data-p="dataP" v-bind="ptmi('root')">
            <transition-group name="p-toast-message" tag="div" @enter="onEnter" @leave="onLeave" v-bind="{ ...ptm('transition') }">
                <ToastMessage
                    v-for="msg of messages"
                    :key="msg.id"
                    :message="msg"
                    :templates="$slots"
                    :closeIcon="closeIcon"
                    :infoIcon="infoIcon"
                    :warnIcon="warnIcon"
                    :errorIcon="errorIcon"
                    :successIcon="successIcon"
                    :closeButtonProps="closeButtonProps"
                    :onMouseEnter="onMouseEnter"
                    :onMouseLeave="onMouseLeave"
                    :onClick="onClick"
                    :unstyled="unstyled"
                    @close="remove($event)"
                    :pt="pt"
                />
            </transition-group>
        </div>
    </Portal>
</template>

<script>
var messageIdx = 0;
</script>

<script setup>
import { cn } from '@openuxkit/utils';
import { setAttribute } from '@openuxkit/utils/dom';
import { isEmpty } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import Portal from 'openvue/portal';
import ToastStyle from 'openvue/toast/style';
import ToastEventBus from 'openvue/toasteventbus';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { toastProps, toastEmits } from './BaseToast.js';
import ToastMessage from './ToastMessage.vue';

defineOptions({ name: 'Toast', inheritAttrs: false, components: { ToastMessage, Portal } });

const props = defineProps(toastProps);
const $state = reactive({});
const emit = defineEmits(toastEmits);
const { cx, ptm, ptmi, sx, isUnstyled, $attrSelector, getPrimeVue, finishSetup } = useComponent({ name: 'Toast', props, state: $state, style: ToastStyle, provides: ['$pcToast'] });
Object.assign($state, {
    messages: []
});
const { messages } = toRefs($state);
const $refs = useTemplateRefs(['container']);
const $fields = {
    styleElement: undefined
};

const dataP = computed(() => {
    return cn({
        [props.position]: props.position
    });
});

function add(message) {
    if (message.id == null) {
        message.id = messageIdx++;
    }

    $state.messages = [...$state.messages, message];
}

function remove(params) {
    const index = $state.messages.findIndex((m) => m.id === params.message.id);

    if (index !== -1) {
        $state.messages.splice(index, 1);
        emit(params.type, { message: params.message });
    }
}

function onAdd(message) {
    if (props.group == message.group) {
        add(message);
    }
}

function onRemove(message) {
    remove({ message, type: 'close' });
}

function onRemoveGroup(group) {
    if (props.group === group) {
        $state.messages = [];
    }
}

function onRemoveAllGroups() {
    $state.messages.forEach((message) => emit('close', { message }));
    $state.messages = [];
}

function onEnter() {
    if (props.autoZIndex) {
        ZIndex.set('modal', $refs.container, props.baseZIndex || getPrimeVue().config.zIndex.modal);
    }
}

function onLeave() {
    if ($refs.container && props.autoZIndex && isEmpty($state.messages)) {
        setTimeout(() => {
            ZIndex.clear($refs.container);
        }, 200);
    }
}

function createStyle() {
    if (!$fields.styleElement && !isUnstyled.value) {
        $fields.styleElement = document.createElement('style');
        $fields.styleElement.type = 'text/css';
        setAttribute($fields.styleElement, 'nonce', getPrimeVue()?.config?.csp?.nonce);
        document.head.appendChild($fields.styleElement);

        let innerHTML = '';

        for (let breakpoint in props.breakpoints) {
            let breakpointStyle = '';

            for (let styleProp in props.breakpoints[breakpoint]) {
                breakpointStyle += styleProp + ':' + props.breakpoints[breakpoint][styleProp] + '!important;';
            }

            innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-toast[${$attrSelector}] {
                                ${breakpointStyle}
                            }
                        }
                    `;
        }

        $fields.styleElement.innerHTML = innerHTML;
    }
}

function destroyStyle() {
    if ($fields.styleElement) {
        document.head.removeChild($fields.styleElement);
        $fields.styleElement = null;
    }
}

finishSetup({ dataP, add, remove, onAdd, onRemove, onRemoveGroup, onRemoveAllGroups, onEnter, onLeave, createStyle, destroyStyle, $fields });

onMounted(() => {
    ToastEventBus.on('add', onAdd);
    ToastEventBus.on('remove', onRemove);
    ToastEventBus.on('remove-group', onRemoveGroup);
    ToastEventBus.on('remove-all-groups', onRemoveAllGroups);

    if (props.breakpoints) {
        createStyle();
    }
});
onBeforeUnmount(() => {
    destroyStyle();

    if ($refs.container && props.autoZIndex) {
        ZIndex.clear($refs.container);
    }

    ToastEventBus.off('add', onAdd);
    ToastEventBus.off('remove', onRemove);
    ToastEventBus.off('remove-group', onRemoveGroup);
    ToastEventBus.off('remove-all-groups', onRemoveAllGroups);
});
</script>
