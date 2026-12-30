<template>
    <DocSectionText v-bind="$attrs">
        <p>
            Enable <i>stacked</i> to pile messages up behind the newest one instead of listing them. Hovering over the stack, or moving keyboard focus into it, spreads the messages into a list and pauses their <i>life</i> timers until it collapses
            again. At most <i>visibleMessages</i> messages are displayed, older ones come back when newer ones are closed. All positions except <i>center</i> are supported.
        </p>
        <p>
            When the messages are customized with a <i>container</i> slot, prefer cards with a solid background and enough vertical padding. The cards behind the front one stay fully rendered, so their content is visible through a transparent
            background and may peek out at the edge of a tight layout.
        </p>
    </DocSectionText>
    <div class="card flex justify-center">
        <Toast stacked position="bottom-right" group="stacked" />
        <Button label="Add" @click="showStacked" />
    </div>
    <DocSectionCode :code="code" />
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
import Toast from '@/volt/Toast.vue';
import { useToast } from 'openvue/usetoast';
import { ref } from 'vue';

const toast = useToast();
const severities = ['success', 'info', 'warn', 'error'] as const;

let count = 0;

const showStacked = () => {
    count++;
    toast.add({ severity: severities[count % severities.length], summary: `Message ${count}`, detail: 'Hover over the stack to expand it', group: 'stacked', life: 5000 });
};

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Toast stacked position="bottom-right" group="stacked" />
        <Button label="Add" @click="showStacked" />
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
import Toast from '@/volt/Toast.vue';
import { useToast } from 'openvue/usetoast';

const toast = useToast();
const severities = ['success', 'info', 'warn', 'error'] as const;

let count = 0;

const showStacked = () => {
    count++;
    toast.add({ severity: severities[count % severities.length], summary: \`Message \${count}\`, detail: 'Hover over the stack to expand it', group: 'stacked', life: 5000 });
};
<\/script>
`);
</script>
