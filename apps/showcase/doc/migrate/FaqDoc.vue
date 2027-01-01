<template>
    <DocSectionText v-bind="$attrs" />
    <div class="doc-section-description" @click="onClick">
        <template v-for="entry of faqEntries" :key="entry.question">
            <h3>{{ entry.question }}</h3>
            <p v-html="entry.answer"></p>
        </template>
    </div>
</template>

<script>
import { faqEntries } from './faq.js';

export default {
    inheritAttrs: false,
    data() {
        return {
            faqEntries
        };
    },
    methods: {
        // Answers are rendered with v-html, so in-app links are plain anchors; keep them client side.
        onClick(event) {
            const link = event.target.closest('a[href^="/"]');

            if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
                event.preventDefault();
                this.$router.push(link.getAttribute('href'));
            }
        }
    }
};
</script>
