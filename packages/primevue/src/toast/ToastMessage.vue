<template>
    <div :class="[cx('message'), message.styleClass]" :style="sx('message', !!stack)" role="alert" aria-live="assertive" aria-atomic="true" :data-p="dataP" v-bind="ptm('message')" @click="onMessageClick" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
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
                <button v-ripple :class="cx('closeButton')" type="button" :aria-label="closeAriaLabel" @click="onCloseClick" :autofocus="!stack" :data-p="dataP" v-bind="{ ...closeButtonProps, ...ptm('closeButton') }">
                    <component :is="templates.closeicon || 'TimesIcon'" :class="[cx('closeIcon'), closeIcon]" v-bind="ptm('closeIcon')" />
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { cn } from '@openuxkit/utils';
import BaseComponent from '@openvue/core/basecomponent';
import CheckIcon from '@openvue/icons/check';
import ExclamationTriangleIcon from '@openvue/icons/exclamationtriangle';
import InfoCircleIcon from '@openvue/icons/infocircle';
import TimesIcon from '@openvue/icons/times';
import TimesCircleIcon from '@openvue/icons/timescircle';
import Ripple from 'openvue/ripple';

export default {
    name: 'ToastMessage',
    hostName: 'Toast',
    extends: BaseComponent,
    emits: ['close', 'measure'],
    closeTimeout: null,
    createdAt: null,
    lifeRemaining: null,
    resizeObserver: null,
    observedElements: null,
    props: {
        message: {
            type: null,
            default: null
        },
        templates: {
            type: Object,
            default: null
        },
        stack: {
            type: Object,
            default: null
        },
        closeIcon: {
            type: String,
            default: null
        },
        infoIcon: {
            type: String,
            default: null
        },
        warnIcon: {
            type: String,
            default: null
        },
        errorIcon: {
            type: String,
            default: null
        },
        successIcon: {
            type: String,
            default: null
        },
        closeButtonProps: {
            type: null,
            default: null
        },
        onMouseEnter: {
            type: Function,
            default: undefined
        },
        onMouseLeave: {
            type: Function,
            default: undefined
        },
        onClick: {
            type: Function,
            default: undefined
        }
    },
    mounted() {
        if (this.message.life) {
            this.lifeRemaining = this.message.life;

            if (!this.stack?.expanded) {
                this.startTimeout();
            }
        }

        this.syncResizeObserver();
    },
    updated() {
        this.syncResizeObserver();
    },
    beforeUnmount() {
        this.clearCloseTimeout();
        this.unbindResizeObserver();
    },
    watch: {
        // The timers of a stack pause and resume together.
        'stack.expanded'(expanded) {
            if (this.message.life) {
                expanded ? this.pauseTimeout() : this.resumeTimeout();
            }
        }
    },
    methods: {
        startTimeout() {
            this.createdAt = new Date().valueOf();
            this.closeTimeout = setTimeout(() => {
                this.close({ message: this.message, type: 'life-end' });
            }, this.lifeRemaining);
        },
        pauseTimeout() {
            if (this.closeTimeout) {
                this.lifeRemaining = Math.max(0, this.createdAt + this.lifeRemaining - new Date().valueOf());
                this.createdAt = null;
                this.clearCloseTimeout();
            }
        },
        resumeTimeout() {
            if (!this.closeTimeout) {
                this.startTimeout();
            }
        },
        measure() {
            const { paddingBottom, borderBottomWidth } = getComputedStyle(this.$el);
            const contentBottom = Math.max(0, ...[...this.$el.children].map((el) => el.offsetTop + el.offsetHeight));

            // The message itself may be forced to the height of the front one, so its natural height comes from the content.
            this.$emit('measure', { message: this.message, height: contentBottom + this.$el.clientTop + (parseFloat(paddingBottom) || 0) + (parseFloat(borderBottomWidth) || 0) });
        },
        syncResizeObserver() {
            if (!this.stack) {
                this.unbindResizeObserver();

                return;
            }

            const elements = [...this.$el.children];

            if (this.observedElements?.length === elements.length && elements.every((el, i) => el === this.observedElements[i])) {
                return;
            }

            this.unbindResizeObserver();
            this.observedElements = elements;
            this.measure();

            if (typeof ResizeObserver !== 'undefined') {
                this.resizeObserver = new ResizeObserver(() => this.measure());
                elements.forEach((el) => this.resizeObserver.observe(el));
            }
        },
        unbindResizeObserver() {
            this.resizeObserver?.disconnect();
            this.resizeObserver = null;
            this.observedElements = null;
        },
        close(params) {
            this.$emit('close', params);
        },
        onCloseClick() {
            this.clearCloseTimeout();
            this.close({ message: this.message, type: 'close' });
        },
        clearCloseTimeout() {
            if (this.closeTimeout) {
                clearTimeout(this.closeTimeout);
                this.closeTimeout = null;
            }
        },
        onMessageClick(event) {
            this.onClick?.({ originalEvent: event, message: this.message });
        },
        handleMouseEnter(event) {
            if (this.onMouseEnter) {
                this.onMouseEnter({ originalEvent: event, message: this.message });

                if (event.defaultPrevented || this.stack) {
                    return;
                }

                if (this.message.life) {
                    this.lifeRemaining = this.createdAt + this.lifeRemaining - new Date().valueOf();
                    this.createdAt = null;
                    this.clearCloseTimeout();
                }
            }
        },
        handleMouseLeave(event) {
            if (this.onMouseLeave) {
                this.onMouseLeave({ originalEvent: event, message: this.message });

                if (event.defaultPrevented || this.stack) {
                    return;
                }

                if (this.message.life) {
                    this.startTimeout();
                }
            }
        }
    },
    computed: {
        iconComponent() {
            return {
                info: !this.infoIcon && InfoCircleIcon,
                success: !this.successIcon && CheckIcon,
                warn: !this.warnIcon && ExclamationTriangleIcon,
                error: !this.errorIcon && TimesCircleIcon
            }[this.message.severity];
        },
        closeAriaLabel() {
            return this.$primevue.config.locale.aria ? this.$primevue.config.locale.aria.close : undefined;
        },
        dataP() {
            return cn({
                [this.message.severity]: this.message.severity,
                stacked: !!this.stack,
                behind: this.stack && this.stack.index > 0 && !this.stack.expanded
            });
        }
    },
    components: {
        TimesIcon: TimesIcon,
        InfoCircleIcon: InfoCircleIcon,
        CheckIcon: CheckIcon,
        ExclamationTriangleIcon: ExclamationTriangleIcon,
        TimesCircleIcon: TimesCircleIcon
    },
    directives: {
        ripple: Ripple
    }
};
</script>
