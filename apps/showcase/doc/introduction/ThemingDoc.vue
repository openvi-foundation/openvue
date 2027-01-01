<template>
    <DocSectionText v-bind="$attrs">
        <p>Components can be used in two modes:</p>
        <ul class="list-disc ps-6 mb-0 flex flex-col gap-2">
            <li><NuxtLink to="/theming/styled">Styled</NuxtLink> starts from a preset (Aura, Lara, Material, Nora or Nide) that you adjust with design tokens.</li>
            <li><NuxtLink to="/theming/unstyled">Unstyled</NuxtLink> keeps the behavior and accessibility and leaves the look to you, with Tailwind CSS or your own styles.</li>
        </ul>
    </DocSectionText>
</template>
