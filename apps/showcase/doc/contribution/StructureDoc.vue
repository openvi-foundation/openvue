<template>
    <DocSectionText v-bind="$attrs">
        <p>The components are in <i>packages/primevue</i>. The folder kept its name from the fork, and the package is published as <i>openvue</i>.</p>
        <DocSectionCode :code="code" hideToggleCode hideStackBlitz />
    </DocSectionText>
</template>

<script>
export default {
    data() {
        return {
            code: {
                basic: `
- apps
  - showcase                // this website
  - volt                    // OpenVolt
- packages
  - auto-import-resolver    // resolver for unplugin-vue-components
  - core                    // code shared by all components
  - forms                   // form validation
  - icons                   // icons used inside components
  - mcp                     // Model Context Protocol server
  - metadata                // list of components and directives
  - migrate                 // migration from PrimeVue
  - nuxt-module             // Nuxt module
  - primevue                // components and directives
  - themes                  // theme presets
`
            }
        };
    }
};
</script>
