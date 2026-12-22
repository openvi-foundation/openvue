import { JSDOM } from 'jsdom';
import path from 'path';
import postcss from 'postcss';
import { compile } from 'sass';
import tailwindcss from 'tailwindcss';
import { describe, expect, it } from 'vitest';
import { getVueApp } from '../components/doc/codeeditor/templates';
import tailwindConfig from '../tailwind.config';

// A dark rule for any other element needs that element in this markup too, or its selector finds nothing.
const markup = '<div class="dark:hidden"></div>';

function applies(selector, htmlClass) {
    const { document } = new JSDOM(`<html class="${htmlClass}"><body>${markup}</body></html>`).window;

    // querySelector instead of matches, because jsdom's matches gets `:root` wrong until a query has run on the document.
    return document.querySelector(selector) !== null;
}

function darkSelectors(css) {
    const selectors = [];

    postcss.parse(css).walkRules((rule) => {
        if (rule.selector.includes('p-dark')) selectors.push(rule.selector);
    });

    return selectors;
}

async function tailwindDarkSelectors(config) {
    const { css } = await postcss([tailwindcss({ ...config, content: [{ raw: markup }] })]).process('@tailwind utilities;', { from: undefined });

    return darkSelectors(css);
}

function scss(file) {
    return compile(path.resolve(__dirname, '../assets/styles/layout/variables', file)).css;
}

function stackBlitzFile(name) {
    return getVueApp({ code: '<template></template>', component: null }).files[name].content;
}

const cases = {
    'tailwind.config.js': () => tailwindDarkSelectors(tailwindConfig),
    'landing/_dark.scss': () => darkSelectors(scss('landing/_dark.scss')),
    'main/_dark.scss': () => darkSelectors(scss('main/_dark.scss')),
    'StackBlitz tailwind.config.js': () => {
        const [, selector] = stackBlitzFile('tailwind.config.js').match(/darkMode: \['selector', '([^']+)'\]/) ?? [];

        return tailwindDarkSelectors({ darkMode: ['selector', selector] });
    },
    'StackBlitz style.css': () => darkSelectors(stackBlitzFile('src/style.css'))
};

// Browser extensions can add their own classes to <html>, so the dark selectors must not need `p-dark` to be its only class.
describe('dark mode selectors', () => {
    it.each(Object.entries(cases))('%s: the dark selectors match when <html> has other classes', async (name, getSelectors) => {
        const selectors = await getSelectors();

        expect(selectors.length, 'no p-dark selectors found').toBeGreaterThan(0);

        for (const selector of selectors) {
            expect(applies(selector, 'extension-class p-dark'), `${selector} with p-dark`).toBe(true);
            expect(applies(selector, 'extension-class'), `${selector} without p-dark`).toBe(false);
        }
    });
});
