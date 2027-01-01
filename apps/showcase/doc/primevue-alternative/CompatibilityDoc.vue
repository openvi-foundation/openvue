<template>
    <DocSectionText v-bind="$attrs">
        <p>
            OpenVue keeps the public API of PrimeVue 4.5.5. Component names, props, events, slots, pass-through options, design tokens and <i>p-</i> classes are the same. <i>usePrimeVue</i>, <i>PrimeVueResolver</i> and the <i>primevue</i> key in the
            Nuxt config also keep their names.
        </p>
        <p>The package names are different:</p>
        <div class="doc-tablewrapper mb-6">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>PrimeVue 4</th>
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
                    <tr>
                        <td>primeicons</td>
                        <td>No change needed. <a href="https://openicons.openvue.dev/" target="_blank" rel="noopener noreferrer" class="doc-link">OpenIcons</a> is available as an alternative.</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p class="mb-0">Some releases change how a component behaves in specific cases. These changes are listed under "Changed" in the <NuxtLink to="/changelog">changelog</NuxtLink>, so check it before you upgrade.</p>
    </DocSectionText>
</template>
