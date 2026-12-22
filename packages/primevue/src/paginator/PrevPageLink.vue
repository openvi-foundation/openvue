<template>
    <button v-ripple :class="cx('prev')" type="button" v-bind="getPTOptions('prev')" data-pc-group-section="pagebutton">
        <component :is="template || 'AngleLeftIcon'" :class="cx('prevIcon')" v-bind="getPTOptions('prevIcon')" />
    </button>
</template>

<script setup>
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import AngleLeftIcon from '@openvue/icons/angleleft';
import Ripple from 'openvue/ripple';
import { prevPageLinkProps } from './BasePrevPageLink.js';

defineOptions({ name: 'PrevPageLink', components: { AngleLeftIcon } });

const props = defineProps(prevPageLinkProps);
const { cx, ptm, $attrs, finishSetup } = useComponent({ name: 'PrevPageLink', props, hostName: 'Paginator' });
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
