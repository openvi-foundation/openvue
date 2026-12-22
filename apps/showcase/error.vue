<template>
    <div class="flex min-h-screen items-center justify-center">
        <component :is="game" v-if="game" ref="game" :origin="compassBox" @drop="dropped = true" @state="gameState = $event" @over="onOver" />
        <!-- During a round the card steps back so pieces are visible over the whole screen, phones included. -->
        <div class="nf-card relative z-10 flex card flex-col items-center gap-8 sm:p-20" :class="{ 'nf-card-away': gameState === 'dropping' || gameState === 'running' }">
            <div class="flex flex-col sm:flex-row items-center justify-center gap-4 text-primary">
                <span class="font-bold text-9xl"> {{ digits[0] }} </span>
                <!-- Once a round starts the compass is down on the floor, so its spot in the 404 stays empty. -->
                <div v-if="dropped" id="nf-slot" class="flex items-center justify-center rounded-full border-2 w-28 h-28" :class="over ? 'border-solid border-red-500' : 'border-dashed border-primary'" aria-hidden="true"></div>
                <div v-else ref="compass" class="flex items-center justify-center bg-primary text-primary-contrast rounded-full w-28 h-28">
                    <i class="pi pi-compass !text-6xl"></i>
                </div>
                <span class="font-bold text-9xl"> {{ digits[2] }} </span>
            </div>
            <!-- After a hit the card turns into the result: same type, same buttons, the culprit in the 0. -->
            <template v-if="over">
                <div class="flex flex-col items-center gap-3 border-t border-surface pt-8" role="status">
                    <div class="font-bold text-center text-4xl">Crushed by {{ article(result.name) }} {{ result.name }}</div>
                    <p class="m-0 text-lg text-center text-muted-color">{{ resultLine }}</p>
                </div>
                <div class="flex flex-col sm:flex-row items-center gap-3">
                    <Button ref="again" label="PLAY AGAIN" icon="pi pi-refresh" @click="playAgain" />
                    <NuxtLink to="/"><Button label="GO TO HOMEPAGE" severity="secondary" variant="outlined" /></NuxtLink>
                </div>
                <NuxtLink :to="result.docs" class="nf-docs inline-flex items-center gap-2 font-medium text-primary">Read the {{ result.name }} docs <i class="pi pi-arrow-right text-sm"></i></NuxtLink>
            </template>
            <template v-else>
                <div class="font-bold text-center text-4xl border-t border-surface pt-8">{{ message }}</div>
                <NuxtLink to="/"><Button label="GO TO HOMEPAGE" /></NuxtLink>
                <p v-if="statusCode === 404" class="m-0 text-sm text-muted-color text-center max-w-xs">
                    <span class="nf-hint-keys">Or stay and dodge: use the arrow keys or A and D.</span>
                    <span class="nf-hint-touch">Or stay and dodge: touch and hold where you want the compass to go.</span>
                </p>
            </template>
        </div>
    </div>
</template>

<script>
/* Nuxt renders this view for every error, not only missing pages. Naming the real status keeps a
   transient runtime failure from being indexed as "Page Not Found", and the noindex tag keeps any
   error view out of search results altogether.

   The head is only rewritten when the error itself was server-rendered, or when the client
   navigated to a missing page. A runtime failure in the browser after a successful server render
   (a script chunk Google's renderer did not download, a hydration error) must not retag the page:
   the server already sent the right title and robots meta, and Google indexes the rendered DOM. */
const CHUNK_LOAD_ERROR = /dynamically imported module|Importing a module script failed|Loading chunk|Loading CSS chunk/i;

export default {
    props: {
        error: {
            type: Object,
            default: null
        }
    },
    setup(props) {
        const statusCode = Number(props.error?.statusCode) || 500;

        if (import.meta.server || statusCode === 404) {
            useHead({
                title: statusCode === 404 ? 'Page Not Found | OpenVue' : `Error ${statusCode} | OpenVue`,
                meta: [{ name: 'robots', content: 'noindex,nofollow' }]
            });
        }

        /* A chunk that failed to download is almost always a stale tab after a deploy. One reload
           fetches the current build; reloadNuxtApp refuses to loop within ten seconds. */
        if (import.meta.client && CHUNK_LOAD_ERROR.test(props.error?.message || '')) {
            reloadNuxtApp({ persistState: true });
        }
    },
    data() {
        return {
            game: null,
            dropped: false,
            gameState: null,
            result: null
        };
    },
    async mounted() {
        // Only a missing page gets the game. It loads after the page is up, in its own chunk.
        if (this.statusCode !== 404) return;

        const { default: NotFoundGame } = await import('@/components/notfound/NotFoundGame.vue');

        this.game = markRaw(NotFoundGame);
    },
    methods: {
        compassBox() {
            return this.$refs.compass?.getBoundingClientRect();
        },
        onOver(result) {
            this.result = result;
            this.$nextTick(() => this.$refs.again?.$el?.focus({ preventScroll: true }));
        },
        playAgain() {
            this.$refs.game?.startRun();
        },
        article(name) {
            return /^[AEIOU]/.test(name) ? 'an' : 'a';
        }
    },
    computed: {
        statusCode() {
            return Number(this.error?.statusCode) || 500;
        },
        digits() {
            return String(this.statusCode).padStart(3, '0');
        },
        over() {
            return this.gameState === 'over' && this.result;
        },
        resultLine() {
            const time = `You lasted ${this.result.time.toFixed(1)} seconds`;

            if (this.result.newBest) return `${time}, your best yet.`;
            if (this.result.best > this.result.time) return `${time}. Your best is ${this.result.best.toFixed(1)}.`;

            return `${time}.`;
        },
        message() {
            return this.statusCode === 404 ? 'Page Not Found' : 'Something went wrong';
        }
    }
};
</script>

<style scoped>
.nf-card {
    transition: opacity 0.3s ease-out;
}

.nf-card-away {
    z-index: 1;
    opacity: 0.15;
    pointer-events: none;
}

.nf-docs {
    text-underline-offset: 4px;
}

.nf-docs:hover {
    text-decoration: underline;
}

.nf-hint-touch {
    display: none;
}

@media (hover: none) and (pointer: coarse) {
    .nf-hint-keys {
        display: none;
    }

    .nf-hint-touch {
        display: inline;
    }
}

@media (prefers-reduced-motion: reduce) {
    .nf-card {
        transition: none;
    }
}
</style>
