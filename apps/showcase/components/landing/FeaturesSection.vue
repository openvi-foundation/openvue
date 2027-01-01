<template>
    <section class="landing-features landing-section">
        <div class="landing-container">
            <div class="landing-section-header">
                <h2 class="landing-section-title">Everything an application needs</h2>
                <p class="landing-section-detail">Components, theming and forms, built to work together and released under one MIT license.</p>
            </div>

            <div class="features-explorer">
                <div class="features-list" role="tablist" aria-orientation="vertical" aria-label="Features" @keydown="onListKeydown">
                    <button
                        v-for="(feature, index) of features"
                        :id="`feature-tab-${feature.id}`"
                        :key="feature.id"
                        ref="tabs"
                        type="button"
                        role="tab"
                        :aria-selected="active === index"
                        :aria-controls="`feature-panel-${feature.id}`"
                        :tabindex="active === index ? 0 : -1"
                        :class="['features-item', { 'is-active': active === index }]"
                        @click="select(index)"
                    >
                        <span class="features-item-title">{{ feature.title }}</span>
                        <span class="features-item-text">{{ feature.text }}</span>
                    </button>
                </div>

                <div class="features-stage">
                    <!-- Phones and tablets show the list as a row of tabs with titles only; the selected feature's sentence moves here. -->
                    <p class="features-active-text">{{ current.text }}</p>
                    <Transition name="features-swap" mode="out-in">
                        <div :id="`feature-panel-${current.id}`" :key="current.id" role="tabpanel" :aria-labelledby="`feature-tab-${current.id}`" class="features-panel">
                            <div v-if="current.id === 'components'" class="features-demo features-demo-table">
                                <DataTable :value="orders" sortField="date" :sortOrder="-1" tableStyle="min-width: 26rem">
                                    <Column field="id" header="Order" />
                                    <Column field="customer" header="Customer" sortable />
                                    <Column field="amount" header="Amount" sortable>
                                        <template #body="{ data }">{{ formatAmount(data.amount) }}</template>
                                    </Column>
                                    <Column field="status" header="Status" sortable>
                                        <template #body="{ data }">
                                            <Tag :value="data.status" :severity="statusSeverity[data.status]" />
                                        </template>
                                    </Column>
                                </DataTable>
                            </div>

                            <div v-else-if="current.id === 'styling'" class="features-demo features-demo-styling">
                                <form v-for="look of looks" :key="look.id" @submit.prevent>
                                    <div class="features-look">{{ look.name }}</div>
                                    <div class="features-field">
                                        <label :for="`features-name-${look.id}`">Workspace name</label>
                                        <InputText :id="`features-name-${look.id}`" v-model="workspace" :unstyled="look.unstyled" :pt="look.pt?.input" />
                                    </div>
                                    <div class="features-check">
                                        <Checkbox v-model="updates" :inputId="`features-updates-${look.id}`" binary :unstyled="look.unstyled" :pt="look.pt?.checkbox" />
                                        <label :for="`features-updates-${look.id}`">Email me about updates</label>
                                    </div>
                                    <Button label="Save changes" :unstyled="look.unstyled" :pt="look.pt?.button" />
                                </form>
                            </div>

                            <div v-else-if="current.id === 'a11y'" class="features-demo features-demo-a11y">
                                <Listbox v-model="city" :options="cities" optionLabel="name" ariaLabelledby="features-listbox-hint" class="w-full" />
                                <p id="features-listbox-hint" class="features-hint">Tab into the list, then use the arrow keys or type a letter to jump.</p>
                            </div>

                            <Form v-else v-slot="$form" :initialValues="account" :resolver="validateAccount" :validateOnValueUpdate="false" validateOnBlur class="features-demo features-demo-form" @submit="submitForm">
                                <div class="features-field">
                                    <label for="features-email">Work email</label>
                                    <InputText id="features-email" name="email" placeholder="you@company.com" fluid :aria-describedby="$form.email?.invalid ? 'features-email-message' : undefined" />
                                    <Message v-if="$form.email?.invalid" id="features-email-message" severity="error" size="small" variant="simple">{{ $form.email.error?.message }}</Message>
                                </div>
                                <div class="features-field">
                                    <label for="features-plan">Plan</label>
                                    <Select name="plan" inputId="features-plan" :options="plans" fluid />
                                </div>
                                <Button type="submit" label="Create account" />
                            </Form>
                        </div>
                    </Transition>

                    <OpenVueNuxtLink :to="current.to" class="features-more">
                        {{ current.more }}
                        <i class="pi pi-arrow-right" aria-hidden="true"></i>
                    </OpenVueNuxtLink>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
/* Zod is only fetched once someone uses the form, so it stays out of the homepage bundle. */
const loadAccountResolver = async () => {
    const [{ zodResolver }, { z }] = await Promise.all([import('@openvue/forms/resolvers/zod'), import('zod')]);

    return zodResolver(z.object({ email: z.email('Enter a full address, like ana@openvue.dev'), plan: z.string() }));
};

let accountResolver;

export default {
    data() {
        return {
            active: 0,
            features: [
                { id: 'components', title: '80+ components', text: 'Inputs, data tables, trees, overlays, menus and charts, built and tested together.', to: '/components', more: 'Browse all components' },
                { id: 'styling', title: 'Styled or unstyled', text: 'Start from a preset and adjust design tokens, or turn styles off and bring your own classes.', to: '/passthrough', more: 'Read about pass-through' },
                { id: 'a11y', title: 'Accessible by default', text: 'Keyboard navigation, focus management and ARIA attributes, following the WCAG guidelines.', to: '/guides/accessibility', more: 'Read the accessibility guide' },
                { id: 'forms', title: 'Form validation', text: 'Check fields with Zod, Yup or Valibot and show each error next to its field.', to: '/forms', more: 'Read the forms guide' }
            ],
            orders: [
                { id: '#1042', customer: 'Ana Petrović', amount: 1290, status: 'Paid', date: 5 },
                { id: '#1041', customer: 'Lukas Berg', amount: 340, status: 'Pending', date: 4 },
                { id: '#1040', customer: 'Sofia Marin', amount: 2150, status: 'Paid', date: 3 },
                { id: '#1039', customer: 'Tom Okafor', amount: 89, status: 'Refunded', date: 2 },
                { id: '#1038', customer: 'Mia Novak', amount: 760, status: 'Paid', date: 1 },
                { id: '#1037', customer: 'Jonas Weber', amount: 1480, status: 'Pending', date: 0 },
                { id: '#1036', customer: 'Lea Horvat', amount: 215, status: 'Paid', date: -1 }
            ],
            statusSeverity: { Paid: 'success', Pending: 'warn', Refunded: 'secondary' },
            workspace: 'Acme',
            updates: true,
            looks: [
                { id: 'preset', name: 'With a preset' },
                {
                    id: 'unstyled',
                    name: 'Unstyled, with your own classes',
                    unstyled: true,
                    pt: {
                        input: { root: 'w-full border-0 border-b-2 border-zinc-900 bg-transparent px-0 py-2 outline-none focus:border-orange-600 dark:border-zinc-100 dark:focus:border-orange-400' },
                        checkbox: {
                            root: 'relative inline-flex h-5 w-5 shrink-0',
                            input: 'peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0',
                            box: ({ context }) => [
                                'flex h-5 w-5 items-center justify-center border-2 border-zinc-900 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-600 peer-focus-visible:ring-offset-2 dark:border-zinc-100',
                                context.checked && 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            ],
                            icon: 'h-3 w-3'
                        },
                        button: {
                            root: 'inline-flex cursor-pointer items-center justify-center rounded-full bg-zinc-900 px-5 py-2.5 font-semibold text-white outline-none hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300'
                        }
                    }
                }
            ],
            cities: [{ name: 'Amsterdam' }, { name: 'Belgrade' }, { name: 'Berlin' }, { name: 'Lisbon' }, { name: 'Madrid' }, { name: 'Paris' }],
            city: { name: 'Belgrade' },
            account: { email: '', plan: 'Team' },
            plans: ['Hobby', 'Team', 'Enterprise']
        };
    },
    computed: {
        current() {
            return this.features[this.active];
        }
    },
    methods: {
        formatAmount(value) {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(value);
        },
        /* On narrow screens the tabs scroll sideways, so the selected one is brought fully into view. */
        select(index) {
            this.active = index;
            this.$refs.tabs[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        },
        /* The list is vertical on desktop and a horizontal row on phones, so both arrow pairs move between features. */
        onListKeydown(event) {
            const last = this.features.length - 1;
            const forward = this.active === last ? 0 : this.active + 1;
            const back = this.active === 0 ? last : this.active - 1;
            const next = { ArrowDown: forward, ArrowRight: forward, ArrowUp: back, ArrowLeft: back, Home: 0, End: last }[event.key];

            if (next === undefined) return;

            event.preventDefault();
            this.select(next);
            this.$refs.tabs[next]?.focus();
        },
        async validateAccount(event) {
            accountResolver ??= loadAccountResolver();

            return (await accountResolver)(event);
        },
        submitForm({ valid, values }) {
            if (!valid) return;

            this.$toast.add({ severity: 'success', summary: 'Account created', detail: `${values.email} on the ${values.plan} plan. Nothing was sent, this is a demo.`, life: 3000 });
        }
    }
};
</script>
