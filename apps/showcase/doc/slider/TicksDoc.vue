<template>
    <DocSectionText v-bind="$attrs">
        <p>When <i>ticks</i> is present, a tick mark is displayed at every step so the possible values are visible. If the steps are too close together to tell apart, for example 100 steps on a narrow slider, no ticks are drawn.</p>
    </DocSectionText>
    <div class="card flex flex-wrap justify-center items-center gap-12">
        <Slider v-model="value" :step="10" ticks class="w-56" />
        <Slider v-model="range" :step="20" ticks range class="w-56" />
    </div>
    <DocSectionCode :code="code" />
</template>

<script>
export default {
    data() {
        return {
            value: 30,
            range: [20, 60],
            code: {
                basic: `
<Slider v-model="value" :step="10" ticks class="w-56" />
<Slider v-model="range" :step="20" ticks range class="w-56" />
`,
                options: `
<template>
    <div class="card flex flex-wrap justify-center items-center gap-12">
        <Slider v-model="value" :step="10" ticks class="w-56" />
        <Slider v-model="range" :step="20" ticks range class="w-56" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            value: 30,
            range: [20, 60]
        }
    }
};
<\/script>
`,
                composition: `
<template>
    <div class="card flex flex-wrap justify-center items-center gap-12">
        <Slider v-model="value" :step="10" ticks class="w-56" />
        <Slider v-model="range" :step="20" ticks range class="w-56" />
    </div>
</template>

<script setup>
import { ref } from 'vue';

const value = ref(30);
const range = ref([20, 60]);
<\/script>
`
            }
        };
    }
};
</script>
