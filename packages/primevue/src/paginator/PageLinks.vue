<template>
    <span :class="cx('pages')" v-bind="ptm('pages')">
        <button
            v-for="pageLink of value"
            :key="pageLink"
            v-ripple
            :class="cx('page', { pageLink })"
            type="button"
            :aria-label="ariaPageLabel(pageLink)"
            :aria-current="pageLink - 1 === page ? 'page' : undefined"
            @click="onPageLinkClick($event, pageLink)"
            v-bind="getPTOptions(pageLink - 1, 'page')"
            :data-p-active="pageLink - 1 === page"
        >
            {{ pageLink }}
        </button>
    </span>
</template>

<script setup>
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import Ripple from 'openvue/ripple';
import { pageLinksProps, pageLinksEmits } from './BasePageLinks.js';

defineOptions({ name: 'PageLinks', inheritAttrs: false });

const props = defineProps(pageLinksProps);
const emit = defineEmits(pageLinksEmits);
const { cx, ptm, getPrimeVue, finishSetup } = useComponent({ name: 'PageLinks', props, hostName: 'Paginator' });
const vRipple = toPlatformDirective(Ripple);

function getPTOptions(pageLink, key) {
    return ptm(key, {
        context: {
            active: pageLink === props.page
        }
    });
}

function onPageLinkClick(event, pageLink) {
    emit('click', {
        originalEvent: event,
        value: pageLink
    });
}

function ariaPageLabel(value) {
    return getPrimeVue().config.locale.aria ? getPrimeVue().config.locale.aria.pageLabel.replace(/{page}/g, value) : undefined;
}

finishSetup({ getPTOptions, onPageLinkClick, ariaPageLabel });
</script>
