<template>
    <div :class="[cx('message'), message.styleClass]" role="alert" aria-live="assertive" aria-atomic="true" :data-p="dataP" v-bind="ptm('message')" @click="onMessageClick" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
        <component v-if="templates.container" :is="templates.container" :message="message" :closeCallback="onCloseClick" />
        <div v-else :class="[cx('messageContent'), message.contentStyleClass]" v-bind="ptm('messageContent')">
            <template v-if="!templates.message">
                <component :is="templates.messageicon ? templates.messageicon : templates.icon ? templates.icon : iconComponent && iconComponent.name ? iconComponent : 'span'" :class="cx('messageIcon')" v-bind="ptm('messageIcon')" />
                <div :class="cx('messageText')" :data-p="dataP" v-bind="ptm('messageText')">
                    <span :class="cx('summary')" :data-p="dataP" v-bind="ptm('summary')">{{ message.summary }}</span>
                    <div v-if="message.detail" :class="cx('detail')" :data-p="dataP" v-bind="ptm('detail')">{{ message.detail }}</div>
                </div>
            </template>
            <component v-else :is="templates.message" :message="message"></component>
            <div v-if="message.closable !== false" v-bind="ptm('buttonContainer')">
                <button v-ripple :class="cx('closeButton')" type="button" :aria-label="closeAriaLabel" @click="onCloseClick" autofocus :data-p="dataP" v-bind="{ ...closeButtonProps, ...ptm('closeButton') }">
                    <component :is="templates.closeicon || 'TimesIcon'" :class="[cx('closeIcon'), closeIcon]" v-bind="ptm('closeIcon')" />
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import CheckIcon from '@openvue/icons/check';
import ExclamationTriangleIcon from '@openvue/icons/exclamationtriangle';
import InfoCircleIcon from '@openvue/icons/infocircle';
import TimesIcon from '@openvue/icons/times';
import TimesCircleIcon from '@openvue/icons/timescircle';
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { toastMessageProps, toastMessageEmits } from './BaseToastMessage.js';

defineOptions({ name: 'ToastMessage', components: { TimesIcon, InfoCircleIcon, CheckIcon, ExclamationTriangleIcon, TimesCircleIcon } });

const props = defineProps(toastMessageProps);
const emit = defineEmits(toastMessageEmits);
const { cx, ptm, getPrimeVue, finishSetup } = useComponent({ name: 'ToastMessage', props, hostName: 'Toast' });
const $fields = {
    closeTimeout: undefined,
    createdAt: undefined,
    lifeRemaining: undefined
};
const vRipple = toPlatformDirective(Ripple);

const iconComponent = computed(() => {
    return {
        info: !props.infoIcon && InfoCircleIcon,
        success: !props.successIcon && CheckIcon,
        warn: !props.warnIcon && ExclamationTriangleIcon,
        error: !props.errorIcon && TimesCircleIcon
    }[props.message.severity];
});
const closeAriaLabel = computed(() => {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.close : undefined;
});
const dataP = computed(() => {
    return cn({
        [props.message.severity]: props.message.severity
    });
});

function startTimeout() {
    $fields.createdAt = new Date().valueOf();
    $fields.closeTimeout = setTimeout(() => {
        close({ message: props.message, type: 'life-end' });
    }, $fields.lifeRemaining);
}

function close(params) {
    emit('close', params);
}

function onCloseClick() {
    clearCloseTimeout();
    close({ message: props.message, type: 'close' });
}

function clearCloseTimeout() {
    if ($fields.closeTimeout) {
        clearTimeout($fields.closeTimeout);
        $fields.closeTimeout = null;
    }
}

function onMessageClick(event) {
    props.onClick?.({ originalEvent: event, message: props.message });
}

function handleMouseEnter(event) {
    if (props.onMouseEnter) {
        props.onMouseEnter({ originalEvent: event, message: props.message });

        if (event.defaultPrevented) {
            return;
        }

        if (props.message.life) {
            $fields.lifeRemaining = $fields.createdAt + $fields.lifeRemaining - new Date().valueOf();
            $fields.createdAt = null;
            clearCloseTimeout();
        }
    }
}

function handleMouseLeave(event) {
    if (props.onMouseLeave) {
        props.onMouseLeave({ originalEvent: event, message: props.message });

        if (event.defaultPrevented) {
            return;
        }

        if (props.message.life) {
            startTimeout();
        }
    }
}

finishSetup({ iconComponent, closeAriaLabel, dataP, startTimeout, close, onCloseClick, clearCloseTimeout, onMessageClick, handleMouseEnter, handleMouseLeave, $fields });

onMounted(() => {
    if (props.message.life) {
        $fields.lifeRemaining = props.message.life;
        startTimeout();
    }
});
onBeforeUnmount(() => {
    clearCloseTimeout();
});
</script>
