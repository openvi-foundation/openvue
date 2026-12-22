<template>
    <button v-ripple :class="cx('last')" type="button" v-bind="getPTOptions('last')" data-pc-group-section="pagebutton">
        <component :is="template || 'AngleDoubleRightIcon'" :class="cx('lastIcon')" v-bind="getPTOptions('lastIcon')" />
    </button>
</template>

<script setup>
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import AngleDoubleRightIcon from '@openvue/icons/angledoubleright';
import Ripple from 'openvue/ripple';
import { lastPageLinkProps } from './BaseLastPageLink.js';

defineOptions({ name: 'LastPageLink', components: { AngleDoubleRightIcon } });

const props = defineProps(lastPageLinkProps);
const { cx, ptm, $attrs, finishSetup } = useComponent({ name: 'LastPageLink', props, hostName: 'Paginator' });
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
