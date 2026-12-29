<template>
    <Portal>
        <div
            ref="container"
            :class="cx('root')"
            :style="sx('root', true, { position })"
            :data-p="dataP"
            @pointerenter="onStackHover"
            @pointermove="onStackHover"
            @pointerleave="onStackLeave"
            @pointerdown="onStackPointerDown"
            @click="onStackClick"
            @focusout="onStackFocusOut"
            v-bind="ptmi('root')"
        >
            <transition-group name="p-toast-message" tag="div" :style="sx('list', isStacked, { last: lastVisibleItem })" @enter="onEnter" @leave="onLeave" @after-leave="onAfterLeave" v-bind="{ ...ptm('transition') }">
                <ToastMessage
                    v-for="(msg, index) of orderedMessages"
                    ref="items"
                    :key="msg.id"
                    :message="msg"
                    :templates="$slots"
                    :stack="isStacked ? stackItems[index] : null"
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
                    @measure="onMeasure"
                    @focusin="onMessageFocusIn($event, msg)"
                    :pt="pt"
                />
            </transition-group>
        </div>
    </Portal>
</template>

<script>
import { cn } from '@openuxkit/utils';
import { findSingle, getFirstFocusableElement, setAttribute } from '@openuxkit/utils/dom';
import { isEmpty } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import Portal from 'openvue/portal';
import ToastEventBus from 'openvue/toasteventbus';
import BaseToast from './BaseToast.vue';
import ToastMessage from './ToastMessage.vue';

var messageIdx = 0;

export default {
    name: 'Toast',
    extends: BaseToast,
    inheritAttrs: false,
    emits: ['close', 'life-end'],
    data() {
        return {
            messages: [],
            hovered: false,
            focusedId: null,
            heights: {}
        };
    },
    styleElement: null,
    outsidePointerListener: null,
    returnFocusTo: null,
    touched: false,
    watch: {
        expanded(value) {
            value ? this.bindOutsidePointerListener() : this.unbindOutsidePointerListener();
        },
        'messages.length'(length) {
            if (length === 0) {
                // The browser may not fire pointerleave for removed elements.
                this.hovered = false;
            }

            this.heights = Object.fromEntries(this.messages.filter(({ id }) => id in this.heights).map(({ id }) => [id, this.heights[id]]));
        }
    },
    mounted() {
        ToastEventBus.on('add', this.onAdd);
        ToastEventBus.on('remove', this.onRemove);
        ToastEventBus.on('remove-group', this.onRemoveGroup);
        ToastEventBus.on('remove-all-groups', this.onRemoveAllGroups);

        if (this.breakpoints) {
            this.createStyle();
        }
    },
    beforeUnmount() {
        this.destroyStyle();
        this.unbindOutsidePointerListener();

        if (this.$refs.container && this.autoZIndex) {
            ZIndex.clear(this.$refs.container);
        }

        ToastEventBus.off('add', this.onAdd);
        ToastEventBus.off('remove', this.onRemove);
        ToastEventBus.off('remove-group', this.onRemoveGroup);
        ToastEventBus.off('remove-all-groups', this.onRemoveAllGroups);
    },
    methods: {
        add(message) {
            if (message.id == null) {
                message.id = messageIdx++;
            }

            this.messages = [...this.messages, message];
        },
        remove(params) {
            const index = this.messages.findIndex((m) => m.id === params.message.id);

            if (index !== -1) {
                this.messages.splice(index, 1);
                this.$emit(params.type, { message: params.message });
            }
        },
        onAdd(message) {
            if (this.group == message.group) {
                this.add(message);
            }
        },
        onRemove(message) {
            this.remove({ message, type: 'close' });
        },
        onRemoveGroup(group) {
            if (this.group === group) {
                this.messages = [];
            }
        },
        onRemoveAllGroups() {
            this.messages.forEach((message) => this.$emit('close', { message }));
            this.messages = [];
        },
        onEnter() {
            if (this.autoZIndex) {
                ZIndex.set('modal', this.$refs.container, this.baseZIndex || this.$primevue.config.zIndex.modal);
            }
        },
        onLeave(el) {
            // A message closed behind the front one leaves underneath the messages that move into its place.
            if (this.isStacked && Number(el.style.zIndex) <= this.messages.length) {
                el.style.zIndex = 0;
            }

            // The element is still in the DOM, so the focus can move on without leaving the stack.
            if (this.isStacked && this.focusedId !== null && el.contains(document.activeElement)) {
                this.$nextTick(() => this.moveFocusFrom(el));
            }
        },
        onAfterLeave() {
            // Removing the focused close button does not reliably fire focusout.
            if (this.focusedId !== null && !this.$refs.container?.contains(document.activeElement)) {
                this.focusedId = null;
            }

            // A new message may have been added while the last one was leaving.
            if (this.$refs.container && this.autoZIndex && isEmpty(this.messages)) {
                ZIndex.clear(this.$refs.container);
            }
        },
        moveFocusFrom(el, retries = 3) {
            const items = this.orderedMessages.map(({ id }) => this.$refs.items?.find((item) => item.message.id === id)).filter(Boolean);
            const isOlder = (item) => el.compareDocumentPosition(item.$el) & Node.DOCUMENT_POSITION_FOLLOWING;
            const candidates = [...items.filter(isOlder), ...items.filter((item) => !isOlder(item)).reverse()];

            for (const { $el, message } of candidates) {
                const target = findSingle($el, '[data-pc-section="closebutton"]') || getFirstFocusableElement($el);

                target?.focus({ preventScroll: true });

                if (target && target === document.activeElement) {
                    this.focusedId = message.id;

                    return;
                }
            }

            // A message that was over the limit does not accept focus until its transition has started.
            if (candidates.length && retries > 0 && el.contains(document.activeElement)) {
                requestAnimationFrame(() => this.moveFocusFrom(el, retries - 1));

                return;
            }

            const returnFocusTo = this.returnFocusTo;

            this.focusedId = null;
            this.returnFocusTo = null;
            returnFocusTo?.isConnected && returnFocusTo.focus({ preventScroll: true });
        },
        onMeasure({ message, height }) {
            if (this.heights[message.id] !== height) {
                this.heights = { ...this.heights, [message.id]: height };
            }
        },
        onStackHover(event) {
            // A finger does not hover, see onStackClick.
            if (this.isStacked && this.messages.length && event.pointerType !== 'touch') {
                this.hovered = true;
            }
        },
        onStackLeave(event) {
            // Lifting the finger also fires pointerleave, the stack stays expanded until something else is tapped.
            if (event.pointerType !== 'touch') {
                this.hovered = false;
            }
        },
        onStackPointerDown(event) {
            // Not every browser sets pointerType on click events.
            this.touched = event.pointerType === 'touch';
        },
        onStackClick(event) {
            // Tapping a message expands the stack, unless the tap closed it. Otherwise the timers of the others would stay paused.
            if (this.touched && this.isStacked) {
                const tapped = this.$refs.items?.find(({ $el }) => $el.contains(event.target));

                if (tapped && this.messages.some(({ id }) => id === tapped.message.id)) {
                    this.hovered = true;
                }
            }

            this.touched = false;
        },
        onMessageFocusIn(event, message) {
            if (!this.isStacked) {
                return;
            }

            // Only keyboard focus expands the stack, otherwise it would stay open after a mouse click inside it.
            this.focusedId = event.target.matches(':focus-visible') ? message.id : null;

            if (!this.$refs.container?.contains(event.relatedTarget)) {
                this.returnFocusTo = event.relatedTarget;
            }
        },
        onStackFocusOut(event) {
            if (!this.$refs.container?.contains(event.relatedTarget)) {
                this.focusedId = null;
            }
        },
        bindOutsidePointerListener() {
            // A stack expanded by touch collapses when something else is tapped.
            if (!this.outsidePointerListener) {
                this.outsidePointerListener = (event) => {
                    if (!this.$refs.container?.contains(event.target)) {
                        this.hovered = false;
                    }
                };

                document.addEventListener('pointerdown', this.outsidePointerListener);
            }
        },
        unbindOutsidePointerListener() {
            if (this.outsidePointerListener) {
                document.removeEventListener('pointerdown', this.outsidePointerListener);
                this.outsidePointerListener = null;
            }
        },
        createStyle() {
            if (!this.styleElement && !this.isUnstyled) {
                this.styleElement = document.createElement('style');
                this.styleElement.type = 'text/css';
                setAttribute(this.styleElement, 'nonce', this.$primevue?.config?.csp?.nonce);
                document.head.appendChild(this.styleElement);

                let innerHTML = '';

                for (let breakpoint in this.breakpoints) {
                    let breakpointStyle = '';

                    for (let styleProp in this.breakpoints[breakpoint]) {
                        breakpointStyle += styleProp + ':' + this.breakpoints[breakpoint][styleProp] + '!important;';
                    }

                    innerHTML += `
                        @media screen and (max-width: ${breakpoint}) {
                            .p-toast[${this.$attrSelector}] {
                                ${breakpointStyle}
                            }
                        }
                    `;
                }

                this.styleElement.innerHTML = innerHTML;
            }
        },
        destroyStyle() {
            if (this.styleElement) {
                document.head.removeChild(this.styleElement);
                this.styleElement = null;
            }
        }
    },
    computed: {
        // Also read by the Volt Toast through `instance`, which is not type checked. Update it there too when renaming this.
        isStacked() {
            return this.stacked && this.position !== 'center';
        },
        expanded() {
            return this.isStacked && (this.hovered || this.focusedId !== null);
        },
        visibleLimit() {
            return Math.max(1, this.visibleMessages);
        },
        orderedMessages() {
            // Newest first, so that the front message is also the first one in the tab order.
            return this.isStacked ? [...this.messages].reverse() : this.messages;
        },
        frontHeight() {
            // A new message is not measured until it is mounted, use the previous front message until then.
            return this.orderedMessages.map(({ id }) => this.heights[id]).find((height) => height !== undefined);
        },
        stackItems() {
            // The template reads this on every render, even when the messages are not stacked.
            if (!this.isStacked) {
                return [];
            }

            const lastLevel = this.visibleLimit - 1;
            let level = 0;
            let offset = 0;
            let lastOffset = 0;

            return this.orderedMessages.map(({ id }, index) => {
                // The focused message stays visible over the limit, a new message must not take the focus away.
                const hidden = index > lastLevel && id !== this.focusedId;

                if (index === lastLevel) {
                    lastOffset = offset;
                }

                const item = {
                    index,
                    // Messages over the limit wait right behind the last one within it.
                    level: this.expanded ? (hidden ? lastLevel : level) : Math.min(index, this.visibleLimit),
                    count: this.messages.length,
                    side: this.position?.startsWith('bottom') ? 'bottom' : 'top',
                    expanded: this.expanded,
                    hidden,
                    offset: hidden ? lastOffset : offset,
                    height: this.expanded || index === 0 ? this.heights[id] : this.frontHeight
                };

                if (!hidden) {
                    level++;
                    offset += this.heights[id] ?? 0;
                }

                return item;
            });
        },
        lastVisibleItem() {
            return this.stackItems.filter(({ hidden }) => !hidden).pop();
        },
        dataP() {
            return cn({
                [this.position]: this.position,
                stacked: this.isStacked,
                expanded: this.expanded
            });
        }
    },
    components: {
        ToastMessage: ToastMessage,
        Portal: Portal
    }
};
</script>
