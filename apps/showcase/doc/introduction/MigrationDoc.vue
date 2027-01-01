<template>
    <DocSectionText v-bind="$attrs">
        <p>OpenVue has the same components and API as PrimeVue 4. One command renames the packages in an existing project:</p>
        <DocSectionCode :code="code" hideToggleCode hideStackBlitz />
        <p class="mb-0">It shows a summary of the changes and asks before writing anything. Add <i>--dry</i> to only see the preview. The <NuxtLink to="/migrate">migration guide</NuxtLink> covers every step.</p>
    </DocSectionText>
</template>

<script>
export default {
    data() {
        return {
            code: {
                basic: `
npx @openvue/migrate
`
            }
        };
    }
};
</script>
