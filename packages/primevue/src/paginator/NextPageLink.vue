<template>
    <button v-ripple :class="cx('next')" type="button" v-bind="getPTOptions('next')" data-pc-group-section="pagebutton">
        <component :is="template || 'AngleRightIcon'" :class="cx('nextIcon')" v-bind="getPTOptions('nextIcon')" />
    </button>
</template>

<script setup>
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import AngleRightIcon from '@openvue/icons/angleright';
import Ripple from 'openvue/ripple';
import { nextPageLinkProps } from './BaseNextPageLink.js';

defineOptions({ name: 'NextPageLink', components: { AngleRightIcon } });

const props = defineProps(nextPageLinkProps);
const { cx, ptm, $attrs, finishSetup } = useComponent({ name: 'NextPageLink', props, hostName: 'Paginator' });
const vRipple = toPlatformDirective(Ripple);

function getPTOptions(key) {
    return ptm(key, {
        context: {
            disabled: $attrs.disabled
        }
    });
}

finishSetup({ getPTOptions });
</script>
