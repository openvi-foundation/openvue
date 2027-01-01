<template>
    <div>
        <DocSeo title="Contribution - OpenVue" description="How to contribute to OpenVue: report a bug, set up the repository and open a pull request." />

        <div class="doc">
            <div class="doc-main">
                <div class="doc-intro">
                    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                        <div class="flex-1">
                            <h1>Contribution Guide</h1>
                            <p>How to report bugs, set up the project and open a pull request.</p>
                        </div>
                        <DocCopyMarkdown docType="page" class="flex-shrink-0" />
                    </div>
                </div>
                <DocSections :docs="docs" />
            </div>
            <DocSectionNav :docs="docs" />
        </div>
    </div>
</template>

<script>
import DocCopyMarkdown from '@/components/doc/DocCopyMarkdown.vue';
import IssuesDoc from '@/doc/contribution/IssuesDoc.vue';
import MaintainersDoc from '@/doc/contribution/MaintainersDoc.vue';
import PullRequestsDoc from '@/doc/contribution/PullRequestsDoc.vue';
import SetupDoc from '@/doc/contribution/SetupDoc.vue';
import StructureDoc from '@/doc/contribution/StructureDoc.vue';
import WaysToHelpDoc from '@/doc/contribution/WaysToHelpDoc.vue';

export default {
    components: { DocCopyMarkdown },
    data() {
        return {
            docs: [
                {
                    id: 'waystohelp',
                    label: 'Ways to Help',
                    component: WaysToHelpDoc
                },
                {
                    id: 'issues',
                    label: 'Reporting Issues',
                    component: IssuesDoc
                },
                {
                    id: 'setup',
                    label: 'Development Setup',
                    component: SetupDoc
                },
                {
                    id: 'structure',
                    label: 'Project Structure',
                    component: StructureDoc
                },
                {
                    id: 'pullrequests',
                    label: 'Pull Requests',
                    component: PullRequestsDoc
                },
                {
                    id: 'maintainers',
                    label: 'Becoming a Maintainer',
                    component: MaintainersDoc
                }
            ]
        };
    }
};
</script>
