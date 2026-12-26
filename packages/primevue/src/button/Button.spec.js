import { mount } from '@vue/test-utils';
import Button from './Button.vue';

describe('Button.vue', () => {
    it('is Button element exist', () => {
        const wrapper = mount(Button, {
            props: {
                label: 'Submit'
            }
        });

        expect(wrapper.find('.p-button.p-component').exists()).toBe(true);
        expect(wrapper.find('.p-button-label').exists()).toBe(true);
    });
});

describe('Button.vue', () => {
    it('is icon exist and right position', () => {
        const icon = 'pi pi-discord';
        const iconPos = 'right';
        const label = 'Save';
        const props = { icon, iconPos };
        let wrapper;

        wrapper = mount(Button, {
            props
        });

        expect(wrapper.find('.p-button-icon-only').exists()).toBe(true);

        wrapper = mount(Button, {
            props: { ...props, label }
        });

        expect(wrapper.find('.p-button-icon.p-button-icon-' + iconPos).exists()).toBe(true);
    });
});

describe('Button.vue', () => {
    it('is badge working', () => {
        const badge = '5';
        const badgeClass = 'p-badge-danger';
        const wrapper = mount(Button, {
            props: { badge, badgeClass }
        });

        expect(wrapper.find('.p-badge').text()).toEqual(badge);
        expect(wrapper.find('.' + badgeClass).exists()).toBe(true);
    });
});

describe('Button.vue', () => {
    it('is loading working', async () => {
        const loadingIcon = 'pi pi-discord';
        const wrapper = mount(Button, {
            props: {
                loading: false,
                loadingIcon
            }
        });

        expect(wrapper.find('.p-disabled').exists()).toBe(false);

        await wrapper.setProps({ loading: true });
        const array = loadingIcon.split(' ');
        const lastIcon = '.' + array.join('.');

        expect(wrapper.find('.p-button-loading').exists()).toBe(true);
        expect(wrapper.find('.p-button-loading-icon' + lastIcon).exists()).toBe(true);

        await wrapper.setProps({ loading: false });

        expect(wrapper.find('.p-button-loading').exists()).toBe(false);
    });

    it('keeps native button disabled during loading even when disabled is false', async () => {
        const wrapper = mount(Button, {
            props: {
                label: 'Submit',
                loading: true
            },
            attrs: {
                type: 'submit',
                disabled: false
            }
        });

        const button = wrapper.find('button');

        expect(button.attributes('type')).toBe('submit');
        expect(button.attributes('disabled')).toBeDefined();
        expect(button.attributes('data-p-disabled')).toBe('true');

        await wrapper.setProps({ loading: false });

        expect(button.attributes('disabled')).toBeUndefined();
        expect(button.attributes('data-p-disabled')).toBe('false');
    });

    it('preserves pt context.disabled during loading', () => {
        const wrapper = mount(Button, {
            props: {
                label: 'Submit',
                loading: true,
                pt: {
                    root: ({ context }) => ({
                        'data-pt-disabled': String(context.disabled)
                    })
                }
            },
            attrs: {
                disabled: false
            }
        });

        const button = wrapper.find('button');

        expect(button.attributes('data-pt-disabled')).toBe('true');
        expect(button.attributes('disabled')).toBeDefined();
    });

    it('does not add disabled attribute when rendered as a non-button element during loading', () => {
        const wrapper = mount(Button, {
            props: {
                as: 'a',
                label: 'Link',
                loading: true
            },
            attrs: {
                href: '/docs'
            }
        });

        const link = wrapper.find('a');

        expect(link.attributes('href')).toBe('/docs');
        expect(link.attributes('disabled')).toBeUndefined();
        expect(link.attributes('data-p-disabled')).toBe('true');
    });
});
