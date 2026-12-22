<template>
    <div :class="containerClass" :style="style" v-bind="ptmi('root')">
        <DockSub :model="model" :templates="$slots" :tooltipOptions="tooltipOptions" :position="position" :menuId="menuId" :aria-label="ariaLabel" :aria-labelledby="ariaLabelledby" :tabindex="tabindex" :pt="pt" :unstyled="unstyled"></DockSub>
    </div>
</template>

<script setup>
import { useComponent } from '@openvue/core/usecomponent';
import DockStyle from 'openvue/dock/style';
import { computed, onBeforeUnmount, onMounted, reactive, toRefs } from 'vue';
import { dockProps } from './BaseDock.js';
import DockSub from './DockSub.vue';

defineOptions({ name: 'Dock', inheritAttrs: false, components: { DockSub } });

const props = defineProps(dockProps);
const $state = reactive({});
const { cx, ptmi, finishSetup } = useComponent({ name: 'Dock', props, state: $state, style: DockStyle, provides: ['$pcDock'] });
Object.assign($state, {
    query: null,
    queryMatches: false
});
const { query, queryMatches } = toRefs($state);
const $fields = {
    matchMediaListener: undefined,
    mobileActive: undefined
};

const containerClass = computed(() => {
    return [props.class, cx('root')];
});

function bindMatchMediaListener() {
    if (!$fields.matchMediaListener) {
        const query = matchMedia(`(max-width: ${props.breakpoint})`);

        $state.query = query;
        $state.queryMatches = query.matches;

        $fields.matchMediaListener = () => {
            $state.queryMatches = query.matches;
            $fields.mobileActive = false;
        };

        $state.query.addEventListener('change', $fields.matchMediaListener);
    }
}

function unbindMatchMediaListener() {
    if ($fields.matchMediaListener) {
        $state.query.removeEventListener('change', $fields.matchMediaListener);
        $fields.matchMediaListener = null;
    }
}

finishSetup({ containerClass, bindMatchMediaListener, unbindMatchMediaListener, $fields });

onMounted(() => {
    bindMatchMediaListener();
});
onBeforeUnmount(() => {
    unbindMatchMediaListener();
});
</script>
