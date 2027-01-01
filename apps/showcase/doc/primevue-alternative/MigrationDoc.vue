<template>
    <DocSectionText v-bind="$attrs">
        <p>To test OpenVue without changing your code, point <i>primevue</i> to OpenVue in <i>package.json</i> and install. Your imports stay the same.</p>
        <DocSectionCode :code="alias" hideToggleCode hideStackBlitz />
        <p>To migrate, restore the original version and run the codemod. It renames the packages in your dependencies and imports. The first command only lists the files that would change.</p>
        <DocSectionCode :code="migrate" hideToggleCode hideStackBlitz />
        <p class="mb-0">It works with Vite, Nuxt and Laravel projects on PrimeVue 4, including monorepos. The <NuxtLink to="/migrate">migration guide</NuxtLink> explains what it changes.</p>
    </DocSectionText>
</template>

<script>
import pkg from '../../../../packages/primevue/package.json';

export default {
    data() {
        return {
            alias: {
                basic: `
{
    "dependencies": {
        "primevue": "npm:openvue@${pkg.version}"
    }
}
`
            },
            migrate: {
                basic: `
npx @openvue/migrate --dry
npx @openvue/migrate
`
            }
        };
    }
};
</script>
