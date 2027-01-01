import PrimeVue from '@openvue/core/config';
import { mount } from '@vue/test-utils';
import Button from 'openvue/button';
import Card from 'openvue/card';
import Checkbox from 'openvue/checkbox';
import CheckboxGroup from 'openvue/checkboxgroup';
import DataTable from 'openvue/datatable';
import Dialog from 'openvue/dialog';
import InputNumber from 'openvue/inputnumber';
import InputText from 'openvue/inputtext';
import RadioButton from 'openvue/radiobutton';
import RadioButtonGroup from 'openvue/radiobuttongroup';
import Select from 'openvue/select';
import TieredMenu from 'openvue/tieredmenu';
import Tooltip from 'openvue/tooltip';
import { createSSRApp, h, isReactive, nextTick, reactive, ref, shallowRef, withDirectives } from 'vue';
import { renderToString } from 'vue/server-renderer';

describe('Composition API compatibility', () => {
    for (const component of [Card, CheckboxGroup, InputText]) {
        it(component.name + ' runs the creation hook once before mount, including on the server', async () => {
            const events = [];
            const pt = {
                hooks: {
                    onCreated: () => {
                        events.push('created');
                    },
                    onBeforeMount: () => {
                        events.push('mount');
                    }
                }
            };
            const wrapper = mount(component, { props: { pt } });

            expect(events).toEqual(['created', 'mount']);
            wrapper.unmount();
            events.length = 0;
            await renderToString(createSSRApp({ render: () => h(component, { pt }) }));
            expect(events).toEqual(['created']);
        });
    }

    it('warns once for an unknown instance member in development', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        try {
            const pt = { root: ({ instance }) => ({ title: instance.missingTitle ?? instance.missingTitle }) };
            const wrapper = mount(Button, { props: { pt } });

            expect(warn.mock.calls.filter(([message]) => message.includes('unknown instance member missingTitle'))).toHaveLength(1);
            wrapper.unmount();
        } finally {
            warn.mockRestore();
        }
    });

    it('keeps the instance raw in reactive state and exposes its template refs', () => {
        let instance;
        const pt = {
            root: (options) => {
                instance = options.instance;
            }
        };
        const wrapper = mount(Select, { props: { pt, options: ['A'] } });
        const state = reactive({ instance });

        expect(isReactive(state.instance)).toBe(false);
        expect(state.instance).toBe(instance);
        expect(instance.$refs.focusInput).toBe(wrapper.find('[role="combobox"]').element);
        wrapper.unmount();
    });

    describe('template refs', () => {
        let wrapper;

        const mountWithRef = (component, props) => {
            const target = ref();

            wrapper = mount({ render: () => h(component, { ...props, ref: target }) }, { global: { plugins: [PrimeVue], stubs: { teleport: true } } });

            return target;
        };

        afterEach(() => wrapper.unmount());

        it('reach methods, computed values and state that are not in defineExpose', async () => {
            const dialog = mountWithRef(Dialog, { visible: true, maximizable: true });

            expect(dialog.value.maximized).toBe(false);
            dialog.value.maximize({ target: null });
            await nextTick();
            expect(dialog.value.maximized).toBe(true);
            expect(dialog.value.$data.maximized).toBe(true);
            expect(wrapper.find('.p-dialog-maximized').exists()).toBe(true);
            expect(isReactive(dialog.value)).toBe(false);
        });

        it('can write state but not props', async () => {
            const table = mountWithRef(DataTable, { value: [{ id: 1 }, { id: 2 }], paginator: true, rows: 1, first: 1 });

            expect(table.value.$el).toBe(wrapper.find('.p-datatable').element);
            expect(table.value.d_first).toBe(1);
            table.value.resetPage();
            expect(table.value.d_first).toBe(0);
            table.value.d_first = 1;
            await nextTick();
            expect(wrapper.find('.p-paginator-page-selected').text()).toBe('2');
            expect(() => (table.value.rows = 5)).toThrow(TypeError);
            expect(table.value.rows).toBe(1);
        });

        it('can be spied on, except for props', () => {
            const select = mountWithRef(Select, { options: ['A'] });
            const show = vi.spyOn(select.value, 'show').mockReturnValue('mocked');

            expect(select.value.show()).toBe('mocked');
            expect(show).toHaveBeenCalledTimes(1);
            expect(Reflect.defineProperty(select.value, 'options', { value: [], configurable: true })).toBe(false);
            expect(select.value.options).toEqual(['A']);
        });

        it('keep exposed members, Vue built-ins and global properties', () => {
            const menu = mountWithRef(TieredMenu, { model: [{ label: 'A' }] });

            expect(menu.value.visible).toBe(true);
            expect(menu.value.toggle).toBeTypeOf('function');
            expect(menu.value.$.type.name).toBe('TieredMenu');
            expect(menu.value.$emit).toBeTypeOf('function');
            expect(menu.value.$nextTick).toBeTypeOf('function');
            expect(menu.value.$primevue.config).toBeDefined();
            expect('toggle' in menu.value).toBe(true);
            expect('missing' in menu.value).toBe(false);
            expect(menu.value.missing).toBeUndefined();
        });
    });

    it('renders in browsers without Object.hasOwn', () => {
        const { hasOwn } = Object;

        try {
            delete Object.hasOwn;

            const pt = { root: { 'data-result': 'pt' } };

            for (const [component, props] of [
                [Button, { label: 'A' }],
                [InputText, { modelValue: 'A' }],
                [Select, { options: ['A'], modelValue: 'A' }],
                [Card, {}]
            ]) {
                const wrapper = mount(component, { props: { ...props, pt }, global: { plugins: [PrimeVue] } });

                expect(wrapper.attributes('data-result')).toBe('pt');
                wrapper.unmount();
            }

            const directives = mount({ render: () => h('div', [h(Button, { label: 'Ripple' }), withDirectives(h('span'), [[Tooltip, 'Help']]), h(Button, { label: 'Second' })]) }, { global: { plugins: [[PrimeVue, { ripple: true }]] } });

            try {
                expect(directives.findAll('[data-p-ink]')).toHaveLength(2);
                expect(directives.find('[data-pd-tooltip]').exists()).toBe(true);
                const ids = directives.findAll('button').map((button) => button.element.$pd.ripple.attrSelector);

                expect(new Set(ids).size).toBe(2);
                expect(Object.hasOwn).toBeUndefined();
            } finally {
                directives.unmount();
            }
        } finally {
            Object.hasOwn = hasOwn;
        }
    });

    const cases = [
        [Button, { loading: true }, { loading: false }, (instance) => instance.disabled],
        [InputText, { modelValue: 'A' }, { modelValue: '' }, (instance) => instance.$filled],
        [Select, { modelValue: 'A', options: ['A', 'B'] }, { modelValue: 'B' }, (instance) => instance.isSelected('A')]
    ];

    for (const [component, props, update, read] of cases) {
        const options = { pt: { [component.name.toLowerCase()]: ({ instance }) => ({ root: { 'data-result': String(read(instance)) } }) } };

        it(component.name + ' resolves global PT on first render and after prop changes', async () => {
            const wrapper = mount(component, { props, global: { plugins: [[PrimeVue, options]] } });

            expect(wrapper.attributes('data-result')).toBe('true');
            await wrapper.setProps(update);
            expect(wrapper.attributes('data-result')).toBe('false');
            wrapper.unmount();
        });

        it(component.name + ' resolves global PT during SSR', async () => {
            const app = createSSRApp({ render: () => h(component, props) });

            app.use(PrimeVue, options);
            expect(await renderToString(app)).toContain('data-result="true"');
        });
    }

    for (const [Group, Child] of [
        [CheckboxGroup, Checkbox],
        [RadioButtonGroup, RadioButton]
    ]) {
        it(Child.name + ' follows the group invalid state in styles and PT', async () => {
            const key = '$pc' + Group.name;
            const pt = { root: ({ instance }) => ({ 'data-group': String(instance[key]?.$invalid) }) };
            const wrapper = mount(Group, { props: { invalid: true }, slots: { default: () => h(Child, { value: 'A', pt }) } });
            const child = wrapper.getComponent(Child);

            expect(child.classes()).toContain('p-invalid');
            expect(child.attributes('data-group')).toBe('true');
            await wrapper.setProps({ invalid: false });
            expect(child.classes()).not.toContain('p-invalid');
            expect(child.attributes('data-group')).toBe('false');
            wrapper.unmount();
        });
    }

    it('exposes the current InputNumber formatter through a parent template ref', async () => {
        const input = shallowRef();
        const wrapper = mount(
            {
                props: { locale: String },
                render() {
                    return h(InputNumber, { ref: input, locale: this.locale });
                }
            },
            { props: { locale: 'en-US' } }
        );

        expect(input.value.getFormatter).toBeInstanceOf(Intl.NumberFormat);
        expect(input.value.getFormatter.resolvedOptions().locale).toBe('en-US');
        await wrapper.setProps({ locale: 'de-DE' });
        expect(input.value.getFormatter.resolvedOptions().locale).toBe('de-DE');
        wrapper.unmount();
    });
});
