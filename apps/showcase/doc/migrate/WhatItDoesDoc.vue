<template>
    <DocSectionText v-bind="$attrs">
        <p>The migration renames these packages in every <i>package.json</i>, in <i>pnpm-workspace.yaml</i> and in the imports of JavaScript, TypeScript, Vue, Astro and MDX files:</p>
        <div class="doc-tablewrapper mb-6">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>PrimeVue</th>
                        <th>OpenVue</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>primevue</td>
                        <td><i>openvue</i></td>
                    </tr>
                    <tr>
                        <td>@primevue/*</td>
                        <td><i>@openvue/*</i></td>
                    </tr>
                    <tr>
                        <td>@primeuix/themes</td>
                        <td><i>@openvue/themes</i></td>
                    </tr>
                    <tr>
                        <td>@primeuix/*</td>
                        <td><i>@openuxkit/*</i></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>OpenVue packages are set to an exact version, without <i>^</i>. Add a range if you want your package manager to pick up new releases. This matters most for libraries that list PrimeVue in <i>peerDependencies</i>.</p>
        <p>The migration does not change:</p>
        <ul class="list-disc ps-6 mb-0 flex flex-col gap-2">
            <li><i>primeicons</i>, <i>primeflex</i> and <i>tailwindcss-primeui</i>, which work with OpenVue as they are.</li>
            <li>The <i>primevue</i> key in the Nuxt config, which has the same name in OpenVue.</li>
            <li>CSS, HTML and <i>tsconfig.json</i> files.</li>
            <li>Files in <i>node_modules</i>, <i>dist</i>, <i>build</i>, <i>vendor</i>, <i>coverage</i> and cache folders.</li>
        </ul>
    </DocSectionText>
</template>
