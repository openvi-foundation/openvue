<template>
    <DocSectionText v-bind="$attrs">
        <p>
            The <a href="https://openvi.dev/about" target="_blank" rel="noopener noreferrer">OpenVi Foundation</a> is an independent organization that maintains open source UI libraries. It is not owned or funded by a company. It maintains four
            projects, all MIT licensed:
        </p>
        <div class="doc-tablewrapper">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Project</th>
                        <th>Forked from</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row"><a href="https://github.com/openvi-foundation/openvue" target="_blank" rel="noopener noreferrer" class="doc-link">OpenVue</a></th>
                        <td>PrimeVue</td>
                        <td>UI components for Vue and Nuxt</td>
                    </tr>
                    <tr>
                        <th scope="row"><a href="https://openvi.dev/projects/openux" target="_blank" rel="noopener noreferrer" class="doc-link">OpenUXKit</a></th>
                        <td>PrimeUIX</td>
                        <td>The theming engine, design tokens and presets used by OpenVue</td>
                    </tr>
                    <tr>
                        <th scope="row"><a href="https://openicons.openvue.dev" target="_blank" rel="noopener noreferrer" class="doc-link">OpenIcons</a></th>
                        <td>PrimeIcons</td>
                        <td>The icon set used on this site</td>
                    </tr>
                    <tr>
                        <th scope="row"><a href="https://openvolt.openvue.dev" target="_blank" rel="noopener noreferrer" class="doc-link">OpenVolt</a></th>
                        <td>PrimeVue Volt</td>
                        <td>OpenVue components styled with Tailwind CSS, copied into your project</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </DocSectionText>
</template>
