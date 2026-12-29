import { style } from '@openuxkit/styles/toast';
import BaseStyle from '@openvue/core/base/style';

// TODO: Move the stacked styles to `@openuxkit/styles/toast` and turn these variables into design tokens in the theme
// presets of the openux repo (`toast.stack.offset`, `toast.stack.scale.step`, `toast.stack.gap`). The variable names
// already match the ones those tokens would generate, so only the fallbacks need to go away here.
// See https://github.com/openvi-foundation/openvue/issues/765
const stackOffset = 'var(--p-toast-stack-offset, 0.75rem)';
const stackGap = 'var(--p-toast-stack-gap, 1rem)';
const stackScaleStep = 'var(--p-toast-stack-scale-step, 0.05)';
// Without a minimum, messages deep in a large stack shrink to nothing and then come back flipped.
const stackMinScale = 0.5;

const severities = ['info', 'success', 'warn', 'error', 'secondary', 'contrast'];

// The transition must not include `transform`: transition-group would then run its own move animation and fight with
// the inline position. That is also why messages are placed with `translate` and `scale`.
//
// `visibility` only transitions while a message is being hidden, so that it can fade out first. A message that comes back has
// to be visible right away, otherwise it can not receive the focus when the one in front of it is closed.
//
// Only the default content fades out behind the front message. With a `container` slot the direct child is the whole card,
// background included, so hiding it would make the message disappear from the stack.
const stackedStyle = `
    .p-toast-stacked .p-toast-message {
        transition-property: translate, scale, height, opacity;
        transition-duration: 300ms;
        transition-timing-function: ease-out;
    }

    .p-toast-stacked .p-toast-message-hidden {
        transition-property: translate, scale, height, opacity, visibility;
    }

    .p-toast-stacked .p-toast-message > .p-toast-message-content {
        transition: opacity 200ms ease-out;
    }

    .p-toast-stacked .p-toast-message-behind > .p-toast-message-content {
        opacity: 0;
    }

    ${severities
        .map(
            // Most presets use translucent backgrounds, a solid layer keeps the messages behind from showing through.
            // `:where` keeps the specificity of the base rule, so a custom `styleClass` can override it as usual.
            (severity) => `
    :where(.p-toast-stacked) .p-toast-message-${severity} {
        background: linear-gradient(dt('toast.${severity}.background'), dt('toast.${severity}.background')), dt('overlay.popover.background');
        -webkit-backdrop-filter: none;
        backdrop-filter: none;
    }`
        )
        .join('\n')}

    .p-toast-stacked {
        --p-toast-stack-edge: -100%;
    }

    .p-toast-stacked.p-toast-bottom-left,
    .p-toast-stacked.p-toast-bottom-center,
    .p-toast-stacked.p-toast-bottom-right {
        --p-toast-stack-edge: 100%;
    }

    .p-toast-stacked .p-toast-message-enter-active {
        animation: p-animate-toast-stacked-enter 300ms ease-out;
    }

    .p-toast-stacked .p-toast-message-leave-active {
        pointer-events: none;
        animation: p-animate-toast-stacked-leave 250ms ease-in forwards;
    }

    .p-toast-stacked .p-toast-message-front.p-toast-message-leave-active {
        animation-name: p-animate-toast-stacked-leave-front;
    }

    .p-toast-stacked .p-toast-message-leave-to .p-toast-message-content {
        padding: dt('toast.content.padding');
    }

    @keyframes p-animate-toast-stacked-enter {
        from {
            opacity: 0;
            transform: translateY(var(--p-toast-stack-edge));
        }
    }

    @keyframes p-animate-toast-stacked-leave {
        to {
            opacity: 0;
            transform: scale(0.9);
        }
    }

    @keyframes p-animate-toast-stacked-leave-front {
        to {
            opacity: 0;
            transform: translateY(var(--p-toast-stack-edge));
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .p-toast-stacked .p-toast-message,
        .p-toast-stacked .p-toast-message > .p-toast-message-content {
            transition: none;
            animation: none;
        }
    }
`;

// Position
const inlineStyles = {
    root: ({ position }) => ({
        position: 'fixed',
        top: position === 'top-right' || position === 'top-left' || position === 'top-center' ? '20px' : position === 'center' ? '50%' : null,
        right: (position === 'top-right' || position === 'bottom-right') && '20px',
        bottom: (position === 'bottom-left' || position === 'bottom-right' || position === 'bottom-center') && '20px',
        left: position === 'top-left' || position === 'bottom-left' ? '20px' : position === 'center' || position === 'top-center' || position === 'bottom-center' ? '50%' : null
    }),
    // Stacked layout, inline so that it also works in unstyled mode.
    list: ({ last }) => ({
        position: 'relative',
        // Covers the gaps too, so that moving between two messages does not collapse the stack.
        height: last ? `calc(${(last.expanded ? last.offset : 0) + (last.height ?? 0)}px + ${last.level} * ${last.expanded ? stackGap : stackOffset})` : '0px'
    }),
    // Includes the margins of the slot content in the measured height.
    container: { display: 'flow-root' },
    message: ({ props }) => {
        const { index, level, count, side, expanded, hidden, offset, height } = props.stack;
        const direction = side === 'top' ? 1 : -1;

        return {
            position: 'absolute',
            [side]: 0,
            insetInline: 0,
            margin: 0,
            boxSizing: 'border-box',
            // Keep the natural height of the content and line it up with the edge that peeks out, otherwise a shorter card
            // would not reach that edge and a taller one would be cut through the middle.
            display: 'grid',
            gridTemplate: 'max-content / minmax(0, 1fr)',
            alignContent: side === 'top' ? 'end' : 'start',
            height: height === undefined ? undefined : `${height}px`,
            overflow: index > 0 ? 'hidden' : undefined,
            zIndex: count - index,
            translate: expanded ? `0 calc(${direction} * (${offset}px + ${level} * ${stackGap}))` : `0 calc(${direction * level} * ${stackOffset})`,
            scale: expanded ? '1' : `max(${stackMinScale}, 1 - ${level} * ${stackScaleStep})`,
            // Scale towards the edge that peeks out, so the offset stays the same whatever the height is.
            transformOrigin: side === 'top' ? 'center bottom' : 'center top',
            opacity: hidden ? 0 : undefined,
            visibility: hidden ? 'hidden' : undefined
        };
    }
};

const classes = {
    root: ({ instance, props }) => [
        'p-toast p-component p-toast-' + props.position,
        {
            'p-toast-stacked': instance.isStacked,
            'p-toast-expanded': instance.expanded
        }
    ],
    message: ({ props }) => [
        'p-toast-message',
        {
            'p-toast-message-info': props.message.severity === 'info' || props.message.severity === undefined,
            'p-toast-message-warn': props.message.severity === 'warn',
            'p-toast-message-error': props.message.severity === 'error',
            'p-toast-message-success': props.message.severity === 'success',
            'p-toast-message-secondary': props.message.severity === 'secondary',
            'p-toast-message-contrast': props.message.severity === 'contrast',
            'p-toast-message-front': props.stack?.index === 0,
            'p-toast-message-behind': props.stack?.index > 0 && !props.stack.expanded,
            'p-toast-message-hidden': props.stack?.hidden
        }
    ],
    messageContent: 'p-toast-message-content',
    messageIcon: ({ props }) => [
        'p-toast-message-icon',
        {
            [props.infoIcon]: props.message.severity === 'info',
            [props.warnIcon]: props.message.severity === 'warn',
            [props.errorIcon]: props.message.severity === 'error',
            [props.successIcon]: props.message.severity === 'success'
        }
    ],
    messageText: 'p-toast-message-text',
    summary: 'p-toast-summary',
    detail: 'p-toast-detail',
    closeButton: 'p-toast-close-button',
    closeIcon: 'p-toast-close-icon'
};

export default BaseStyle.extend({
    name: 'toast',
    style: style + stackedStyle,
    classes,
    inlineStyles
});
