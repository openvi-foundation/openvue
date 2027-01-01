<template>
    <DocSeo title="Migrate from PrimeVue to OpenVue" description="Move a PrimeVue 4 project to OpenVue. What the @openvue/migrate command changes, how to run it and how to test OpenVue first." :json-ld="jsonLd" />
    <div class="doc">
        <div class="doc-main">
            <div class="doc-intro">
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                    <div class="flex-1">
                        <h1>Migration from PrimeVue v4</h1>
                        <p>The @openvue/migrate command renames PrimeVue packages to OpenVue in your dependencies and imports.</p>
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
import RequirementsDoc from '@/doc/migrate/RequirementsDoc.vue';
import TryDoc from '@/doc/migrate/TryDoc.vue';
import UsageDoc from '@/doc/migrate/UsageDoc.vue';
import WhatItDoesDoc from '@/doc/migrate/WhatItDoesDoc.vue';
import OptionsDoc from '@/doc/migrate/OptionsDoc.vue';
import FaqDoc from '@/doc/migrate/FaqDoc.vue';
import { faqJsonLd } from '@/doc/migrate/faq.js';

export default {
    components: { DocCopyMarkdown },
    data() {
        return {
            jsonLd: faqJsonLd,
            docs: [
                {
                    id: 'requirements',
                    label: 'Before You Start',
                    component: RequirementsDoc
                },
                {
                    id: 'try',
                    label: 'Test OpenVue First',
                    component: TryDoc
                },
                {
                    id: 'usage',
                    label: 'Run the Migration',
                    component: UsageDoc
                },
                {
                    id: 'whatitdoes',
                    label: 'What Changes',
                    component: WhatItDoesDoc
                },
                {
                    id: 'options',
                    label: 'Options',
                    component: OptionsDoc
                },
                {
                    id: 'faq',
                    label: 'FAQ',
                    component: FaqDoc
                }
            ]
        };
    }
};
</script>
