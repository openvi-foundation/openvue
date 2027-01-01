<template>
    <div :ref="containerRef" class="layout-topbar">
        <div class="layout-topbar-inner">
            <div class="layout-topbar-logo-container">
                <OpenVueNuxtLink to="/" class="layout-topbar-logo" aria-label="OpenVue home">
                    <img src="/open_vue_logo.svg" alt="" width="66" height="31" />
                    <span class="layout-topbar-name">OpenVue</span>
                </OpenVueNuxtLink>
                <OpenVueNuxtLink to="/" class="layout-topbar-icon" aria-label="OpenVue home">
                    <img src="/open_vue_logo.svg" alt="" width="53" height="25" />
                </OpenVueNuxtLink>
            </div>

            <nav class="layout-topbar-nav" aria-label="Primary">
                <ul>
                    <li v-for="link in primaryLinks" :key="link.label">
                        <OpenVueNuxtLink :to="link.to" class="layout-topbar-nav-link">{{ link.label }}</OpenVueNuxtLink>
                    </li>
                    <li ref="resources" @keydown.esc="closeResources(true)" @focusout="onResourcesFocusOut">
                        <button ref="resourcesButton" type="button" class="layout-topbar-nav-link" aria-controls="topbar-resources" :aria-expanded="resourcesActive" @click="toggleResources">
                            <span>Resources</span>
                            <i class="pi pi-chevron-down" aria-hidden="true"></i>
                        </button>
                        <ul v-show="resourcesActive" id="topbar-resources" class="layout-topbar-nav-panel">
                            <li v-for="link in resourceLinks" :key="link.label">
                                <a v-if="link.href" :href="link.href" target="_blank" rel="noopener noreferrer" @click="closeResources()">
                                    <span>{{ link.label }}</span>
                                    <i class="pi pi-external-link" aria-hidden="true"></i>
                                </a>
                                <OpenVueNuxtLink v-else :to="link.to" @click="closeResources()">{{ link.label }}</OpenVueNuxtLink>
                            </li>
                        </ul>
                    </li>
                </ul>
            </nav>

            <ul class="topbar-items">
                <li>
                    <button type="button" class="topbar-item search-item" aria-label="Search" @click="openSearch">
                        <i class="pi pi-search"></i>
                        <span class="search-item-label">Search</span>
                        <span class="search-item-hint" aria-hidden="true">{{ searchHint }}</span>
                    </button>
                </li>
                <li>
                    <a href="https://github.com/openvi-foundation/openvue" target="_blank" rel="noopener noreferrer" class="topbar-item star-item" aria-label="OpenVue on GitHub">
                        <i class="pi pi-github"></i>
                        <span v-if="starsLabel" class="star-item-count">{{ starsLabel }}</span>
                    </a>
                </li>
                <li>
                    <button type="button" class="topbar-item" :aria-label="$appState.darkTheme ? 'Switch to light mode' : 'Switch to dark mode'" @click="toggleDarkMode">
                        <i :class="['pi', { 'pi-moon': $appState.darkTheme, 'pi-sun': !$appState.darkTheme }]"></i>
                    </button>
                </li>
                <li v-if="showConfigurator">
                    <button
                        v-styleclass="{ selector: '@next', enterFromClass: 'hidden', enterActiveClass: 'px-overlay-enter-active', leaveToClass: 'hidden', leaveActiveClass: 'px-overlay-leave-active', hideOnOutsideClick: true }"
                        type="button"
                        class="topbar-item config-item"
                        aria-label="Styles and colours"
                        title="Styles and colours"
                    >
                        <i class="pi pi-palette"></i>
                    </button>
                    <AppConfigurator :showDesigner="showDesigner" />
                </li>
                <li v-if="showMenuButton" class="menu-button">
                    <button type="button" class="topbar-item menu-button" @click="toggleMobileMenu" aria-haspopup="dialog" :aria-expanded="mobileMenuActive" aria-label="Menu">
                        <i class="pi pi-bars"></i>
                    </button>
                </li>
            </ul>
        </div>
        <AppSearch />
        <AppMobileMenu :visible="mobileMenuActive" :sections="navLinks" @close="closeMobileMenu" />
    </div>
</template>

<script>
import EventBus from '@/app/AppEventBus';
import AppMobileMenu from './AppMobileMenu.vue';

export default {
    setup() {
        const { starsLabel } = useGitHubStars();

        return { starsLabel };
    },
    outsideClickListener: null,
    props: {
        showMenuButton: {
            type: Boolean,
            default: true
        },
        // The designer drawer is mounted by the documentation layout, so its button in the settings
        // panel is hidden on pages that use the bare layout and would have nothing to open.
        showDesigner: {
            type: Boolean,
            default: true
        },
        showConfigurator: {
            type: Boolean,
            default: true
        }
    },
    scrollListener: null,
    container: null,
    data() {
        return {
            /* OpenVolt and Templates live on their own sites, so those entries leave the showcase. */
            navLinks: [
                { label: 'Docs', to: '/introduction', panel: 'docs', icon: 'pi pi-book' },
                { label: 'Components', to: '/components', panel: 'components', icon: 'pi pi-th-large' },
                { label: 'Theme Builder', to: '/theme', icon: 'pi pi-palette' },
                { label: 'Migration', to: '/migrate', icon: 'pi pi-arrow-right-arrow-left', resource: true },
                { label: 'Templates', href: 'https://deni.openvue.dev/', icon: 'pi pi-desktop', resource: true },
                { label: 'OpenVolt', href: 'https://openvolt.openvue.dev/', icon: 'pi pi-bolt', resource: true }
            ],
            searchHint: '⌘K',
            mobileMenuActive: false,
            resourcesActive: false
        };
    },
    computed: {
        primaryLinks() {
            return this.navLinks.filter((link) => !link.resource);
        },
        resourceLinks() {
            return this.navLinks.filter((link) => link.resource);
        }
    },
    desktopQuery: null,
    mounted() {
        if (!/Mac|iPhone|iPad/.test(navigator.platform)) this.searchHint = 'Ctrl K';

        this.bindScrollListener();

        this.desktopQuery = window.matchMedia('(min-width: 1024px)');
        this.desktopQuery.addEventListener('change', this.onDesktopChange);
    },
    beforeUnmount() {
        if (this.scrollListener) {
            this.unbindScrollListener();
        }

        this.unbindOutsideClickListener();
        this.desktopQuery?.removeEventListener('change', this.onDesktopChange);
    },
    methods: {
        toggleMobileMenu() {
            this.mobileMenuActive = !this.mobileMenuActive;
        },
        closeMobileMenu() {
            this.mobileMenuActive = false;
        },
        onDesktopChange(event) {
            if (event.matches) this.closeMobileMenu();
        },
        openSearch() {
            EventBus.emit('open-search');
        },
        toggleDarkMode() {
            EventBus.emit('dark-mode-toggle', { dark: !this.$appState.darkTheme });
        },
        toggleResources() {
            if (this.resourcesActive) {
                this.closeResources();
            } else {
                this.resourcesActive = true;
                this.bindOutsideClickListener();
            }
        },
        closeResources(restoreFocus = false) {
            if (!this.resourcesActive) return;

            this.resourcesActive = false;
            this.unbindOutsideClickListener();

            if (restoreFocus) this.$refs.resourcesButton.focus();
        },
        onResourcesFocusOut(event) {
            if (event.relatedTarget && !this.$refs.resources.contains(event.relatedTarget)) this.closeResources();
        },
        bindScrollListener() {
            if (!this.scrollListener) {
                if (this.container) {
                    this.scrollListener = () => {
                        if (window.scrollY > 0) this.container.classList.add('layout-topbar-sticky');
                        else this.container.classList.remove('layout-topbar-sticky');
                    };
                }
            }

            window.addEventListener('scroll', this.scrollListener);
        },
        unbindScrollListener() {
            if (this.scrollListener) {
                window.removeEventListener('scroll', this.scrollListener);
                this.scrollListener = null;
            }
        },
        bindOutsideClickListener() {
            if (!this.outsideClickListener) {
                this.outsideClickListener = (event) => {
                    if (!this.$refs.resources.contains(event.target)) this.closeResources();
                };

                document.addEventListener('click', this.outsideClickListener);
            }
        },
        unbindOutsideClickListener() {
            if (this.outsideClickListener) {
                document.removeEventListener('click', this.outsideClickListener);
                this.outsideClickListener = null;
            }
        },
        containerRef(el) {
            this.container = el;
        }
    },
    components: {
        AppMobileMenu
    }
};
</script>
