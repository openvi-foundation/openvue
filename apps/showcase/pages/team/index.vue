<template>
    <div>
        <DocSeo title="About OpenVue | Maintained by the OpenVi Foundation" description="Who maintains OpenVue, how decisions are made and how to contact the project. OpenVue is an MIT-licensed fork of PrimeVue 4 by the OpenVi Foundation." />

        <div class="doc">
            <div class="doc-main">
                <div class="doc-intro">
                    <h1>About OpenVue</h1>
                    <p>OpenVue is an open source UI library for Vue and Nuxt, maintained by the OpenVi Foundation. It is not affiliated with PrimeTek.</p>
                </div>
                <DocSections :docs="docs" />
            </div>
            <DocSectionNav :docs="docs" />
        </div>
    </div>
</template>

<script>
import FoundationDoc from '@/doc/team/FoundationDoc.vue';
import GetInvolvedDoc from '@/doc/team/GetInvolvedDoc.vue';
import GovernanceDoc from '@/doc/team/GovernanceDoc.vue';
import MaintainersDoc from '@/doc/team/MaintainersDoc.vue';
import WhyDoc from '@/doc/team/WhyDoc.vue';

export default {
    data() {
        return {
            docs: [
                {
                    id: 'why',
                    label: 'Background',
                    component: WhyDoc
                },
                {
                    id: 'maintainers',
                    label: 'Maintainers',
                    component: MaintainersDoc
                },
                {
                    id: 'foundation',
                    label: 'The OpenVi Foundation',
                    component: FoundationDoc
                },
                {
                    id: 'governance',
                    label: 'Governance',
                    component: GovernanceDoc
                },
                {
                    id: 'getinvolved',
                    label: 'Contact and Contributing',
                    component: GetInvolvedDoc
                }
            ]
        };
    }
};
</script>
