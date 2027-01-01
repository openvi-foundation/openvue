<template>
    <DocSectionText v-bind="$attrs">
        <ul class="list-disc ps-6 mb-0 flex flex-col gap-2">
            <li>The project has to use PrimeVue 4. For version 3 or older, follow the <NuxtLink to="/guides/migration/v4">PrimeVue v4 migration guide</NuxtLink> first.</li>
            <li>Node.js 18 or newer is required.</li>
            <li>Commit or stash your changes, so that the migration is a separate diff that is easy to review and revert.</li>
        </ul>
    </DocSectionText>
</template>
