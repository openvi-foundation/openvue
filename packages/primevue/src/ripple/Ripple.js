import { addClass, createElement, getAttribute, getHeight, getOffset, getOuterHeight, getOuterWidth, getWidth, removeClass } from '@openuxkit/utils/dom';
import { deferRipple } from './DeferredRipple';
import BaseRipple from './BaseRipple';

const Ripple = BaseRipple.extend('ripple', {
    setEnabled(enabled) {
        const el = this.$host;

        if (enabled) {
            this.createRipple(el);
            this.bindEvents(el);
            el.setAttribute('data-pd-ripple', true);
            this.previousStyle ??= { overflow: el.style.overflow, position: el.style.position };
            el.style.overflow = 'hidden';
            el.style.position = 'relative';
        } else {
            this.remove(el);
        }
    },
    unmounted(el) {
        this.remove(el);
    },
    timeout: undefined,
    methods: {
        bindEvents(el) {
            this.mouseDownListener ??= this.onMouseDown.bind(this);
            el.addEventListener('mousedown', this.mouseDownListener);
        },
        unbindEvents(el) {
            if (!this.mouseDownListener) return;
            el.removeEventListener('mousedown', this.mouseDownListener);
            this.mouseDownListener = undefined;
        },
        createRipple(el) {
            let ink = this.getInk(el);

            if (!ink) {
                ink = createElement('span', {
                    role: 'presentation',
                    'aria-hidden': true,
                    'data-p-ink': true,
                    'data-p-ink-active': false,
                    class: !this.isUnstyled() && this.cx('root'),
                    onAnimationEnd: (this.animationEndListener ??= this.onAnimationEnd.bind(this)),
                    [this.$attrSelector]: '',
                    'p-bind': this.ptm('root')
                });

                el.appendChild(ink);

                this.$el = ink;
            }
        },
        remove(el) {
            let ink = this.getInk(el);

            clearTimeout(this.timeout);
            this.unbindEvents(el);

            if (this.previousStyle) {
                if (el.style.overflow === 'hidden') el.style.overflow = this.previousStyle.overflow;
                if (el.style.position === 'relative') el.style.position = this.previousStyle.position;
                this.previousStyle = undefined;
            }

            el.removeAttribute('data-pd-ripple');
            const ownedInk = this.$el === el ? ink : this.$el;

            ownedInk?.removeEventListener('animationend', this.animationEndListener);
            ownedInk?.remove();
            this.$el = el;
        },
        onMouseDown(event) {
            let target = event.currentTarget;
            let ink = this.getInk(target);

            if (!ink || getComputedStyle(ink, null).display === 'none') {
                return;
            }

            !this.isUnstyled() && removeClass(ink, 'p-ink-active');
            ink.setAttribute('data-p-ink-active', 'false');

            if (!getHeight(ink) && !getWidth(ink)) {
                let d = Math.max(getOuterWidth(target), getOuterHeight(target));

                ink.style.height = d + 'px';
                ink.style.width = d + 'px';
            }

            let offset = getOffset(target);
            let x = event.pageX - offset.left + document.body.scrollTop - getWidth(ink) / 2;
            let y = event.pageY - offset.top + document.body.scrollLeft - getHeight(ink) / 2;

            ink.style.top = y + 'px';
            ink.style.left = x + 'px';

            !this.isUnstyled() && addClass(ink, 'p-ink-active');
            ink.setAttribute('data-p-ink-active', 'true');

            clearTimeout(this.timeout);
            this.timeout = setTimeout(() => {
                if (ink) {
                    !this.isUnstyled() && removeClass(ink, 'p-ink-active');
                    ink.setAttribute('data-p-ink-active', 'false');
                }
            }, 401);
        },
        onAnimationEnd(event) {
            if (this.timeout) {
                clearTimeout(this.timeout);
            }

            !this.isUnstyled() && removeClass(event.currentTarget, 'p-ink-active');
            event.currentTarget.setAttribute('data-p-ink-active', 'false');
        },
        getInk(el) {
            return el && el.children ? [...el.children].find((child) => getAttribute(child, 'data-pc-name') === 'ripple') : undefined;
        }
    }
});

export default deferRipple(Ripple);
