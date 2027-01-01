<template>
    <DocSectionText v-bind="$attrs">
        <p>Options that select a mode, and <i>--yes</i>, run the migration without questions. The same happens in CI.</p>
        <div class="doc-tablewrapper">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Option</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>[dir]</i></td>
                        <td>The folder to migrate. The default is the current folder</td>
                    </tr>
                    <tr>
                        <td><i>--mode &lt;mode&gt;</i></td>
                        <td><i>full</i>, <i>files-only</i> or <i>dry</i></td>
                    </tr>
                    <tr>
                        <td><i>--dry</i></td>
                        <td>List the files that would change without writing them. Same as <i>--mode dry</i></td>
                    </tr>
                    <tr>
                        <td><i>--no-install</i></td>
                        <td>Change the files without installing. Same as <i>--mode files-only</i></td>
                    </tr>
                    <tr>
                        <td><i>--force</i></td>
                        <td>Continue even if there are uncommitted changes</td>
                    </tr>
                    <tr>
                        <td><i>--yes</i>, <i>-y</i></td>
                        <td>Run the full migration without questions</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p class="mb-0">Without questions, the migration stops if there are uncommitted changes, unless you add <i>--force</i>. A dry run does not list the references that have to be changed by hand.</p>
    </DocSectionText>
</template>
