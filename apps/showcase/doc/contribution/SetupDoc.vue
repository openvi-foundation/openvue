<template>
    <DocSectionText v-bind="$attrs">
        <p>The repository is a <a href="https://pnpm.io/installation" target="_blank" rel="noopener noreferrer">pnpm</a> workspace. These commands install it and start this website at <i>http://localhost:3000</i>:</p>
        <DocSectionCode :code="code" hideToggleCode hideStackBlitz />
        <p>While you work on a component, run its tests directly:</p>
        <DocSectionCode :code="test" hideToggleCode hideStackBlitz />
    </DocSectionText>
</template>

<script>
export default {
    data() {
        return {
            code: {
                basic: `
git clone https://github.com/openvi-foundation/openvue.git
cd openvue
pnpm install
pnpm run dev
`
            },
            test: {
                basic: `
pnpm --filter openvue exec vitest run src/button
`
            }
        };
    }
};
</script>
