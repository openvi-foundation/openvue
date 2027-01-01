<template>
    <section class="landing-start landing-section">
        <div class="landing-container">
            <div class="landing-section-header">
                <h2 class="landing-section-title">Starting from scratch?</h2>
                <p class="landing-section-detail">Install the packages, pick a preset and use a component. With Nuxt there is nothing to import.</p>
                <OpenVueNuxtLink to="/setup" class="landing-link">All setup guides <i class="pi pi-arrow-right" aria-hidden="true"></i></OpenVueNuxtLink>
            </div>

            <div class="start-grid">
                <div v-for="setup of setups" :key="setup.name" class="start-setup">
                    <h3>{{ setup.name }}</h3>
                    <ol>
                        <li v-for="step of setup.steps" :key="step.title">
                            <div class="start-file">{{ step.title }}</div>
                            <pre v-code="step.lang"><code>{{ step.code }}
</code></pre>
                        </li>
                    </ol>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
export default {
    data() {
        return {
            setups: [
                {
                    name: 'Vue with Vite',
                    steps: [
                        { title: 'Terminal', lang: 'script', code: 'npm install openvue @openvue/themes' },
                        {
                            title: 'main.js',
                            lang: 'script',
                            code: `import { createApp } from 'vue';
import OpenVue from 'openvue/config';
import Aura from '@openvue/themes/aura';
import App from './App.vue';

createApp(App)
    .use(OpenVue, { theme: { preset: Aura } })
    .mount('#app');`
                        },
                        {
                            title: 'App.vue',
                            lang: 'markup',
                            code: `<script setup>
import Button from 'openvue/button';
<\/script>

<template>
    <Button label="Save" />
</template>`
                        }
                    ]
                },
                {
                    name: 'Nuxt',
                    steps: [
                        { title: 'Terminal', lang: 'script', code: 'npm install openvue @openvue/themes @openvue/nuxt-module' },
                        {
                            title: 'nuxt.config.ts',
                            lang: 'script',
                            code: `import Aura from '@openvue/themes/aura';

export default defineNuxtConfig({
    modules: ['@openvue/nuxt-module'],
    primevue: {
        options: { theme: { preset: Aura } }
    }
});`
                        },
                        {
                            title: 'app.vue',
                            lang: 'markup',
                            code: `<template>
    <Button label="Save" />
</template>`
                        }
                    ]
                }
            ]
        };
    }
};
</script>
