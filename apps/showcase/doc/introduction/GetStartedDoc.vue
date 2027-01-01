<template>
    <DocSectionText v-bind="$attrs">
        <p>In a Vue project, install OpenVue and its themes:</p>
        <DocSectionCode :code="code" hideToggleCode hideStackBlitz />
        <p>Add the plugin and choose a theme preset in <i>main.js</i>:</p>
        <DocSectionCode :code="plugin" hideToggleCode hideStackBlitz importCode />
        <p>Then import a component where you need it:</p>
        <div class="card flex justify-center">
            <Select v-model="city" :options="cities" placeholder="Select a city" aria-label="City" class="w-56" />
        </div>
        <DocSectionCode :code="component" hideToggleCode hideStackBlitz />
        <p class="mb-0">
            There are complete guides for <NuxtLink to="/vite">Vite</NuxtLink>, <NuxtLink to="/nuxt">Nuxt</NuxtLink>, <NuxtLink to="/laravel">Laravel</NuxtLink> and <NuxtLink to="/cdn">CDN</NuxtLink>. In Nuxt, the module adds the plugin and imports
            components for you.
        </p>
    </DocSectionText>
</template>

<script>
export default {
    data() {
        return {
            city: null,
            cities: ['Amsterdam', 'Belgrade', 'Berlin', 'Lisbon'],
            code: {
                basic: `
npm install openvue @openvue/themes
`
            },
            plugin: {
                basic: `
import { createApp } from 'vue';
import OpenVue from 'openvue/config';
import Aura from '@openvue/themes/aura';
import App from './App.vue';

createApp(App)
    .use(OpenVue, { theme: { preset: Aura } })
    .mount('#app');
`
            },
            component: {
                basic: `
<script setup>
import { ref } from 'vue';
import Select from 'openvue/select';

const city = ref(null);
const cities = ['Amsterdam', 'Belgrade', 'Berlin', 'Lisbon'];
<\/script>

<template>
    <Select v-model="city" :options="cities" placeholder="Select a city" aria-label="City" />
</template>
`
            }
        };
    }
};
</script>
