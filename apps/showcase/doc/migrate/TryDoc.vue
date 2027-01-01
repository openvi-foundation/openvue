<template>
    <DocSectionText v-bind="$attrs">
        <p>You can run your application on OpenVue before you migrate. In <i>package.json</i>, replace the version of <i>primevue</i> with an alias to OpenVue and install. Your imports stay the same.</p>
        <DocSectionCode :code="code" hideToggleCode hideStackBlitz />
        <p>
            This works with npm, pnpm, Yarn and Bun. Theme functions such as <i>updatePreset</i> and <i>usePreset</i> have no effect during the test if you import them from <i>@primeuix/themes</i>. They work again after the migration, when the import
            is <i>@openvue/themes</i>.
        </p>
        <p class="mb-0">Before you run the migration, restore the original PrimeVue version in <i>package.json</i> and install again. The migration stops if it finds the alias.</p>
    </DocSectionText>
</template>

<script>
import pkg from '../../../../packages/primevue/package.json';

export default {
    data() {
        return {
            code: {
                basic: `
{
    "dependencies": {
        "primevue": "npm:openvue@${pkg.version}"
    }
}
`
            }
        };
    }
};
</script>
