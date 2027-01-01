<template>
    <DocSectionText v-bind="$attrs">
        <p>Run the command in the root of your project. In a monorepo, run it in the workspace root.</p>
        <DocSectionCode :code="code" hideToggleCode hideStackBlitz />
        <p>It shows the detected PrimeVue version and package manager, the number of files and references to change, and whether you have uncommitted changes. Then you choose how to continue:</p>
        <ul class="list-disc ps-6 mb-4 flex flex-col gap-2">
            <li><b>Full migration</b> changes the files and runs the install command of your package manager.</li>
            <li><b>Files only</b> changes the files and leaves the install to you.</li>
            <li><b>Dry run</b> lists the files it would change and writes nothing.</li>
        </ul>
        <p class="mb-0">
            If <i>openvue</i> is already installed, only source files are changed. Dependencies stay as they are, so install the other OpenVue packages you need yourself, for example <i>@openvue/themes</i>, and remove the PrimeVue ones.
        </p>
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
