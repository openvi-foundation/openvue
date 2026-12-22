<template>
    <Dialog
        v-model:visible="visible"
        role="alertdialog"
        :class="cx('root')"
        :modal="modal"
        :header="header"
        :blockScroll="blockScroll"
        :appendTo="appendTo"
        :position="position"
        :breakpoints="breakpoints"
        :closeOnEscape="closeOnEscape"
        :draggable="draggable"
        @update:visible="onHide"
        :pt="pt"
        :unstyled="unstyled"
    >
        <template v-if="$slots.container" #container="slotProps">
            <slot name="container" :message="confirmation" :closeCallback="slotProps.closeCallback" :acceptCallback="accept" :rejectCallback="reject" :initDragCallback="slotProps.initDragCallback" />
        </template>
        <template v-if="!$slots.container">
            <template v-if="!$slots.message">
                <slot name="icon">
                    <component v-if="$slots.icon" :is="$slots.icon" :class="cx('icon')" />
                    <span v-else-if="confirmation.icon" :class="[confirmation.icon, cx('icon')]" v-bind="ptm('icon')" />
                </slot>
                <span :class="cx('message')" v-bind="ptm('message')">{{ message }}</span>
            </template>
            <component v-else :is="$slots.message" :message="confirmation"></component>
        </template>
        <template v-if="!$slots.container" #footer>
            <Button
                :class="[cx('pcRejectButton'), confirmation.rejectClass]"
                :autofocus="autoFocusReject"
                :unstyled="unstyled"
                :text="confirmation.rejectProps?.text || false"
                @click="reject()"
                v-bind="confirmation.rejectProps"
                :label="rejectLabel"
                :pt="ptm('pcRejectButton')"
            >
                <template v-if="rejectIcon || $slots.rejecticon" #icon="iconProps">
                    <slot name="rejecticon">
                        <span :class="[rejectIcon, iconProps.class]" v-bind="ptm('pcRejectButton')['icon']" data-pc-section="rejectbuttonicon" />
                    </slot>
                </template>
            </Button>
            <Button :label="acceptLabel" :class="[cx('pcAcceptButton'), confirmation.acceptClass]" :autofocus="autoFocusAccept" :unstyled="unstyled" @click="accept()" v-bind="confirmation.acceptProps" :pt="ptm('pcAcceptButton')">
                <template v-if="acceptIcon || $slots.accepticon" #icon="iconProps">
                    <slot name="accepticon">
                        <span :class="[acceptIcon, iconProps.class]" v-bind="ptm('pcAcceptButton')['icon']" data-pc-section="acceptbuttonicon" />
                    </slot>
                </template>
            </Button>
        </template>
    </Dialog>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import Button from 'openvue/button';
import ConfirmationEventBus from 'openvue/confirmationeventbus';
import ConfirmDialogStyle from 'openvue/confirmdialog/style';
import Dialog from 'openvue/dialog';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { confirmDialogProps } from './BaseConfirmDialog.js';

defineOptions({ name: 'ConfirmDialog', components: { Dialog, Button } });

const props = defineProps(confirmDialogProps);
const $state = reactive({});
const { cx, ptm, getPrimeVue, finishSetup } = useComponent({ name: 'ConfirmDialog', props, state: $state, style: ConfirmDialogStyle, provides: ['$pcConfirmDialog'] });
Object.assign($state, {
    visible: false,
    confirmation: null
});
const { visible, confirmation } = toRefs($state);
const $fields = {
    confirmListener: undefined,
    closeListener: undefined
};

const appendTo = computed(() => {
    return $state.confirmation ? $state.confirmation.appendTo : 'body';
});
const target = computed(() => {
    return $state.confirmation ? $state.confirmation.target : null;
});
const modal = computed(() => {
    return $state.confirmation ? ($state.confirmation.modal == null ? true : $state.confirmation.modal) : true;
});
const header = computed(() => {
    return $state.confirmation ? $state.confirmation.header : null;
});
const message = computed(() => {
    return $state.confirmation ? $state.confirmation.message : null;
});
const blockScroll = computed(() => {
    return $state.confirmation ? $state.confirmation.blockScroll : true;
});
const position = computed(() => {
    return $state.confirmation ? $state.confirmation.position : null;
});
const acceptLabel = computed(() => {
    if ($state.confirmation) {
        const confirmation = $state.confirmation;

        return confirmation.acceptLabel || confirmation.acceptProps?.label || getPrimeVue().config.locale.accept;
    }

    return getPrimeVue().config.locale.accept;
});
const rejectLabel = computed(() => {
    if ($state.confirmation) {
        const confirmation = $state.confirmation;

        return confirmation.rejectLabel || confirmation.rejectProps?.label || getPrimeVue().config.locale.reject;
    }

    return getPrimeVue().config.locale.reject;
});
const acceptIcon = computed(() => {
    return $state.confirmation ? $state.confirmation.acceptIcon : $state.confirmation?.acceptProps ? $state.confirmation.acceptProps.icon : null;
});
const rejectIcon = computed(() => {
    return $state.confirmation ? $state.confirmation.rejectIcon : $state.confirmation?.rejectProps ? $state.confirmation.rejectProps.icon : null;
});
const autoFocusAccept = computed(() => {
    return $state.confirmation.defaultFocus === undefined || $state.confirmation.defaultFocus === 'accept' ? true : false;
});
const autoFocusReject = computed(() => {
    return $state.confirmation.defaultFocus === 'reject' ? true : false;
});
const closeOnEscape = computed(() => {
    return $state.confirmation ? $state.confirmation.closeOnEscape : true;
});

function accept() {
    if ($state.confirmation.accept) {
        $state.confirmation.accept();
    }

    $state.visible = false;
}

function reject() {
    if ($state.confirmation.reject) {
        $state.confirmation.reject();
    }

    $state.visible = false;
}

function onHide() {
    if ($state.confirmation.onHide) {
        $state.confirmation.onHide();
    }

    $state.visible = false;
}

finishSetup({ appendTo, target, modal, header, message, blockScroll, position, acceptLabel, rejectLabel, acceptIcon, rejectIcon, autoFocusAccept, autoFocusReject, closeOnEscape, accept, reject, onHide, $fields });

onMounted(() => {
    $fields.confirmListener = (options) => {
        if (!options) {
            return;
        }

        if (options.group === props.group) {
            $state.confirmation = options;

            if ($state.confirmation.onShow) {
                $state.confirmation.onShow();
            }

            $state.visible = true;
        }
    };

    $fields.closeListener = () => {
        $state.visible = false;
        $state.confirmation = null;
    };

    ConfirmationEventBus.on('confirm', $fields.confirmListener);
    ConfirmationEventBus.on('close', $fields.closeListener);
});
onBeforeUnmount(() => {
    ConfirmationEventBus.off('confirm', $fields.confirmListener);
    ConfirmationEventBus.off('close', $fields.closeListener);
});
</script>
