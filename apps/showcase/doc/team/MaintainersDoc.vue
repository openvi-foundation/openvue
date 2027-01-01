<template>
    <DocSectionText v-bind="$attrs">
        <div class="doc-tablewrapper mb-6">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Responsible for</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row"><a href="https://github.com/NJevric" target="_blank" rel="noopener noreferrer" class="doc-link">Nikola Jevrić</a></th>
                        <td>Co-founder, Director</td>
                        <td>Product direction, core development and library upgrades</td>
                    </tr>
                    <tr>
                        <th scope="row"><a href="https://github.com/dekitriv" target="_blank" rel="noopener noreferrer" class="doc-link">Dejan</a></th>
                        <td>Co-founder, Chief Architect</td>
                        <td>Technical direction, architecture and library upgrades</td>
                    </tr>
                    <tr>
                        <th scope="row"><a href="https://github.com/sane6" target="_blank" rel="noopener noreferrer" class="doc-link">Srđan Sanadrović</a></th>
                        <td>Head of Maintenance</td>
                        <td>Issues, troubleshooting and support</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p class="mb-0">
            Outside contributors also work on code, documentation, design and bug reports. They are listed in the
            <a href="https://github.com/openvi-foundation/openvue#contributors-" target="_blank" rel="noopener noreferrer">README</a>.
        </p>
    </DocSectionText>
</template>
