<template>
    <DocSectionText v-bind="$attrs">
        <p>For anything larger than a small fix, open an issue first so that the approach can be agreed on before you write the code. This includes new props, events and design tokens.</p>
        <ol class="list-decimal ps-6 mb-4 flex flex-col gap-2">
            <li>Fork the repository and create a branch from <i>master</i>.</li>
            <li>Make the change and add or update its tests.</li>
            <li>Run <i>pnpm run lint</i> and <i>pnpm run format</i>.</li>
            <li>If users will notice the change, add an entry under <i>Unreleased</i> in <i>CHANGELOG.md</i>.</li>
            <li>Open the pull request against <i>master</i> and link the issue.</li>
        </ol>
        <p>Use the <i>composition-api</i> branch instead of <i>master</i> only for changes that apply to version 2.0 and not to 1.x.</p>
        <p class="mb-0">
            The <a href="https://github.com/openvi-foundation/openvue/blob/master/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">contributing guide</a> in the repository has more detail on branches, changelog entries and code style.
        </p>
    </DocSectionText>
</template>
