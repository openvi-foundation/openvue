<template>
    <DocSeo title="PrimeVue Alternative | OpenVue, the MIT Fork of PrimeVue 4" description="OpenVue is an MIT-licensed fork of PrimeVue 4.5.5 with the same API. Compare it with staying on PrimeVue 4 or upgrading to PrimeVue 5." :json-ld="jsonLd" />
    <div class="doc">
        <div class="doc-main">
            <div class="doc-intro">
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                    <div class="flex-1">
                        <h1>PrimeVue Alternative</h1>
                        <p>OpenVue is an MIT-licensed fork of PrimeVue 4.5.5. This page compares it with staying on PrimeVue 4 and upgrading to PrimeVue 5.</p>
                    </div>
                    <DocCopyMarkdown docType="page" class="flex-shrink-0" />
                </div>
            </div>
            <DocSections :docs="docs" />
        </div>
        <DocSectionNav :docs="docs" />
    </div>
</template>

<script>
import DocCopyMarkdown from '@/components/doc/DocCopyMarkdown.vue';
import OptionsDoc from '@/doc/primevue-alternative/OptionsDoc.vue';
import CompatibilityDoc from '@/doc/primevue-alternative/CompatibilityDoc.vue';
import MigrationDoc from '@/doc/primevue-alternative/MigrationDoc.vue';
import MaintenanceDoc from '@/doc/primevue-alternative/MaintenanceDoc.vue';
import FaqDoc from '@/doc/primevue-alternative/FaqDoc.vue';
import NoticeDoc from '@/doc/primevue-alternative/NoticeDoc.vue';
import { faqJsonLd } from '@/doc/primevue-alternative/faq.js';

export default {
    components: { DocCopyMarkdown },
    data() {
        return {
            jsonLd: faqJsonLd,
            docs: [
                {
                    id: 'options',
                    label: 'Comparison',
                    component: OptionsDoc
                },
                {
                    id: 'compatibility',
                    label: 'Compatibility',
                    component: CompatibilityDoc
                },
                {
                    id: 'migration',
                    label: 'Migration',
                    component: MigrationDoc
                },
                {
                    id: 'maintenance',
                    label: 'Maintenance',
                    component: MaintenanceDoc
                },
                {
                    id: 'faq',
                    label: 'FAQ',
                    component: FaqDoc
                },
                {
                    id: 'notice',
                    label: 'Trademark Notice',
                    component: NoticeDoc
                }
            ]
        };
    }
};
</script>
