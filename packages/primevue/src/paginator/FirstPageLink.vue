<template>
    <button v-ripple :class="cx('first')" type="button" v-bind="getPTOptions('first')" data-pc-group-section="pagebutton">
        <component :is="template || 'AngleDoubleLeftIcon'" :class="cx('firstIcon')" v-bind="getPTOptions('firstIcon')" />
    </button>
</template>

<script setup>
import { toPlatformDirective } from '@openvue/core/platform';
import { useComponent } from '@openvue/core/usecomponent';
import AngleDoubleLeftIcon from '@openvue/icons/angledoubleleft';
import Ripple from 'openvue/ripple';
import { firstPageLinkProps } from './BaseFirstPageLink.js';

defineOptions({ name: 'FirstPageLink', components: { AngleDoubleLeftIcon } });

const props = defineProps(firstPageLinkProps);
const { cx, ptm, $attrs, finishSetup } = useComponent({ name: 'FirstPageLink', props, hostName: 'Paginator' });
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
