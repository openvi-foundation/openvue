<template>
    <section class="landing-community landing-section">
        <div class="landing-container">
            <div class="landing-section-header">
                <h2 class="landing-section-title">Maintained by the OpenVi Foundation</h2>
                <p class="landing-section-detail">
                    An independent organization with no company behind it. OpenVue is MIT licensed and has no paid tier.
                    <template v-if="downloadsLabel"> It was downloaded {{ downloadsLabel }} times from npm last month.</template>
                </p>
                <OpenVueNuxtLink to="/team" class="landing-link">About the foundation <i class="pi pi-arrow-right" aria-hidden="true"></i></OpenVueNuxtLink>
            </div>

            <dl class="community-list">
                <div>
                    <dt>Maintainers</dt>
                    <dd class="community-maintainers">
                        <a v-for="person of maintainers" :key="person.login" :href="person.profile" target="_blank" rel="noopener noreferrer">
                            <img :src="`${person.avatar}&s=80`" alt="" width="40" height="40" loading="lazy" />
                            <span>
                                <span class="community-name">{{ person.name }}</span>
                                <span class="community-username">@{{ person.login }}</span>
                            </span>
                        </a>
                    </dd>
                </div>
                <div>
                    <dt>Contributors</dt>
                    <dd class="community-contributors">
                        <a v-for="person of contributors" :key="person.login" :href="person.profile" target="_blank" rel="noopener noreferrer" :title="person.name">
                            <img :src="`${person.avatar}&s=80`" :alt="person.name" width="40" height="40" loading="lazy" />
                        </a>
                    </dd>
                </div>
            </dl>

            <div class="community-links">
                <OpenVueNuxtLink to="/contribution" class="landing-link">Contribute <i class="pi pi-arrow-right" aria-hidden="true"></i></OpenVueNuxtLink>
                <a href="https://github.com/openvi-foundation/openvue/discussions" target="_blank" rel="noopener noreferrer" class="landing-link">Ask a question <i class="pi pi-arrow-up-right" aria-hidden="true"></i></a>
            </div>
        </div>
    </section>
</template>

<script>
import contributorsSource from '../../../../.all-contributorsrc?raw';

const MAINTAINERS = { NJevric: 'Nikola Jevrić', dekitriv: 'Dejan', sane6: 'Srđan Sanadrović' };

export default {
    setup() {
        const { downloadsLabel } = useNpmDownloads();

        return { downloadsLabel };
    },
    data() {
        const people = JSON.parse(contributorsSource).contributors.map(({ login, name, avatar_url }) => ({ login, name, avatar: avatar_url, profile: `https://github.com/${login}` }));

        return {
            maintainers: people.filter(({ login }) => MAINTAINERS[login]).map((person) => ({ ...person, name: MAINTAINERS[person.login] })),
            contributors: people.filter(({ login }) => !MAINTAINERS[login])
        };
    }
};
</script>
