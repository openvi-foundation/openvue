<template>
    <DocSectionText v-bind="$attrs">
        <p>
            Enable <i>stacked</i> to pile messages up behind the newest one instead of listing them. Hovering over the stack, or moving keyboard focus into it, spreads the messages into a list and pauses their <i>life</i> timers until it collapses
            again. At most <i>visibleMessages</i> messages are displayed, older ones come back when newer ones are closed. All positions except <i>center</i> are supported.
        </p>
        <p>The <i>--p-toast-stack-offset</i>, <i>--p-toast-stack-scale-step</i> and <i>--p-toast-stack-gap</i> CSS variables adjust how far the messages peek out, how much smaller each one gets and the gap of the expanded list.</p>
        <p>
            When the messages are customized with a <i>container</i> slot, prefer cards with a solid background and enough vertical padding. The cards behind the front one stay fully rendered, so their content is visible through a transparent
            background and may peek out at the edge of a tight layout.
        </p>
    </DocSectionText>
    <div class="card flex justify-center">
        <Toast stacked position="top-right" group="stacked" />
        <Button label="Add" @click="showStacked()" />
    </div>
    <DocSectionCode :code="code" />
</template>

<script>
const severities = ['success', 'info', 'warn', 'error'];

let count = 0;

export default {
    data() {
        return {
            code: {
                basic: `
<Toast stacked position="top-right" group="stacked" />
<Button label="Add" @click="showStacked()" />
`,
                options: `
<template>
    <div class="card flex justify-center">
        <Toast stacked position="top-right" group="stacked" />
        <Button label="Add" @click="showStacked()" />
    </div>
</template>

<script>
const severities = ['success', 'info', 'warn', 'error'];

let count = 0;

export default {
    methods: {
        showStacked() {
            count++;
            this.$toast.add({ severity: severities[count % severities.length], summary: \`Message \${count}\`, detail: 'Hover over the stack to expand it', group: 'stacked', life: 5000 });
        }
    }
};
<\/script>
`,
                composition: `
<template>
    <div class="card flex justify-center">
        <Toast stacked position="top-right" group="stacked" />
        <Button label="Add" @click="showStacked()" />
    </div>
</template>

<script setup>
import { useToast } from "openvue/usetoast";

const toast = useToast();
const severities = ['success', 'info', 'warn', 'error'];

let count = 0;

const showStacked = () => {
    count++;
    toast.add({ severity: severities[count % severities.length], summary: \`Message \${count}\`, detail: 'Hover over the stack to expand it', group: 'stacked', life: 5000 });
};
<\/script>
`
            }
        };
    },
    methods: {
        showStacked() {
            count++;
            this.$toast.add({ severity: severities[count % severities.length], summary: `Message ${count}`, detail: 'Hover over the stack to expand it', group: 'stacked', life: 5000 });
        }
    }
};
</script>
