import PrimeVue from '@openvue/core/config';
import { mount } from '@vue/test-utils';
import Accordion from 'openvue/accordion';
import AccordionTab from 'openvue/accordiontab';
import ColorPicker from 'openvue/colorpicker';
import DataTable from 'openvue/datatable';
import DatePicker from 'openvue/datepicker';
import InputNumber from 'openvue/inputnumber';
import InputOtp from 'openvue/inputotp';
import Popover from 'openvue/popover';
import TreeSelect from 'openvue/treeselect';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

const cases = [
    [DatePicker, { modelValue: new Date(2024, 4, 10) }, (i) => [i.currentYear, i.currentMonth, i.rawValue?.getDate()].join('-'), '2024-4-10'],
    [DataTable, { dataKey: 'id', value: [{ id: 12 }], selection: [{ id: 12 }] }, (i) => i.isSelected({ id: 12 }), true],
    [DataTable, { dataKey: 'id', value: [{ id: 12 }], editingRows: [{ id: 12 }] }, (i) => !!i.d_editingRowKeys?.[12], true],
    [InputOtp, { modelValue: '1234' }, (i) => i.tokens.join(''), '1234'],
    [ColorPicker, { modelValue: 'ff0000' }, (i) => i.hsbValue?.s, 100],
    [TreeSelect, { modelValue: { b: true }, options: [{ key: 'a', label: 'A', children: [{ key: 'b', label: 'B' }] }] }, (i) => i.d_expandedKeys.a, true],
    [InputNumber, { modelValue: 0 }, (i) => i.d_modelValue, 0],
    [Accordion, { activeIndex: 0 }, (i) => i.d_value, '0', { default: () => h(AccordionTab, { header: 'First' }) }]
];

describe('First pass-through evaluation', () => {
    for (const [component, props, read, expected, slots] of cases) {
        const title = component.name + (props.editingRows ? ' editing' : '');

        for (const ssr of [false, true]) {
            it(title + ' initializes before global PT and onCreated on the ' + (ssr ? 'server' : 'client'), async () => {
                const created = [];
                const evaluations = [];
                const options = {
                    unstyled: true,
                    pt: {
                        [component.name.toLowerCase()]: ({ instance }) => {
                            if (instance.$.type.name !== component.name) return {};
                            const value = read(instance);

                            evaluations.push(value);

                            return {
                                root: { 'data-initial': String(value) },
                                hooks: {
                                    onCreated: () => {
                                        created.push(read(instance));
                                    }
                                }
                            };
                        }
                    }
                };

                let html;

                if (ssr) {
                    const app = createSSRApp({ render: () => h(component, props, slots) });

                    html = await renderToString(app.use(PrimeVue, options));
                } else {
                    const wrapper = mount(component, { props, slots, global: { plugins: [[PrimeVue, options]] } });

                    try {
                        html = wrapper.html();
                        await wrapper.setProps({ id: 'updated' });
                    } finally {
                        wrapper.unmount();
                    }
                }

                expect(created).toEqual([expected]);
                expect(evaluations[0]).toBe(expected);
                expect(html).toContain('data-initial="' + expected + '"');
            });
        }
    }

    it('Popover binds its initial outside listener before onCreated and removes it on unmount', () => {
        const created = [];
        const remove = vi.spyOn(document, 'removeEventListener');
        const options = {
            pt: {
                popover: ({ instance }) => ({
                    hooks: {
                        onCreated: () => {
                            created.push(instance.outsideClickListener);
                        }
                    }
                })
            }
        };

        try {
            const wrapper = mount(Popover, { props: { dismissable: true }, global: { plugins: [[PrimeVue, options]] } });

            wrapper.unmount();
            expect(created).toEqual([expect.any(Function)]);
            expect(remove).toHaveBeenCalledWith('click', created[0]);
        } finally {
            remove.mockRestore();
        }
    });

    it('BodyRow expands on its first render and follows expandedRows updates', async () => {
        const wrapper = mount(DataTable, {
            props: { dataKey: 'id', value: [{ id: 12 }], expandedRows: { 12: true } },
            slots: { expansion: () => h('b', { 'data-expanded': '' }, 'Details') },
            global: { plugins: [PrimeVue] }
        });

        try {
            expect(wrapper.find('[data-expanded]').exists()).toBe(true);
            await wrapper.setProps({ expandedRows: {} });
            expect(wrapper.find('[data-expanded]').exists()).toBe(false);
        } finally {
            wrapper.unmount();
        }
    });
});
