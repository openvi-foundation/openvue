# Changelog

All notable changes to OpenVue are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

OpenVue forked from PrimeVue at 4.5.5. Pre-fork history is in [CHANGELOG_PRIMEVUE.md](CHANGELOG_PRIMEVUE.md) and [CHANGELOG_ARCHIVE.md](CHANGELOG_ARCHIVE.md).

All packages in this repository are released together under a single version.

## [Unreleased]

## [2.0.0-rc.1] - 2027-01-01

### Fixed

- `@openvue/themes`: `definePreset()` now infers theme overrides for Aura, Lara, Material, Nide, and Nora. TypeScript may flag misspelled tokens or incorrect values that it previously accepted. ([#763](https://github.com/openvi-foundation/openvue/pull/763))
- `Splitter` no longer throws when a `SplitterPanel` is added after mount, for example with `v-if`, and the panels get the right size when one is added or removed. ([#698](https://github.com/openvi-foundation/openvue/issues/698))
- `ColorPicker` now shows the right color for 3-digit hex values such as `fff`. Before, `fff` was shown as blue. ([#288](https://github.com/openvi-foundation/openvue/issues/288))
- `AutoComplete` now moves to the first suggestion when you press an arrow key while composing text with an IME, such as Korean. Before, the highlight was cleared right away. ([#361](https://github.com/openvi-foundation/openvue/issues/361))
- `vi.spyOn()` on a component's template ref or `wrapper.vm` works again. In 2.0.0-rc.0 the spy was never called. Calls that a component makes to its own methods are still not seen by the spy.

## [2.0.0-rc.0] - 2026-12-27

### Breaking Changes

- OpenVue components now use the Composition API. Your application can keep using the Options API. Replace `extends: Button` and imports of internal `Base*.vue` files with wrapper components that forward attributes and slots. Tests that spy on `Component.methods` should check emitted events or rendered output instead.
- `openvue` now declares Vue `^3.5.0` as a peer dependency. Upgrade Vue before installing OpenVue 2 to keep a single Vue runtime.

### Added

- Added `selectionEquals(selected, candidate)` to `AutoComplete`, `Listbox`, `MultiSelect` and `DataTable` for custom selection matching.
- Added TypeScript declarations for `Dialog.maximize()` and `close()`, `ScrollPanel.refresh()` and `scrollTop()`, `Inplace.open()` and `close()`, `Carousel.navForward()` and `navBackward()`, and `resetPage()` on `DataView`, `DataTable` and `TreeTable`.
- Added `inverted` prop to `Slider` that places the maximum value at the start and the minimum value at the end. ([#726](https://github.com/openvi-foundation/openvue/issues/726))
- Added `ticks` prop to `Slider` that shows a tick mark at every step. ([#634](https://github.com/openvi-foundation/openvue/issues/634))

### Changed

- The `InputNumber` type now matches its runtime behavior. Read `input.value.getFormatter` as a property.
- `DataTable` header checkbox for a `selectionMode="multiple"` column now follows the same rule as the row checkboxes. With `dataKey`, rows are matched by their `dataKey` value, compared as strings, even with `compareSelectionBy="equals"`. Without `dataKey`, clicking a row or its checkbox no longer picks up in-place changes (for example with `push`) to a `shallowRef` or `markRaw` selection array. Replace the array instead: `selected.value = [...selected.value, item]`. Arrays in a `ref` or `reactive` are not affected. ([#729](https://github.com/openvi-foundation/openvue/issues/729))

### Fixed

- `FileUpload` no longer tries to clear a removed input when a request completes after unmount.
- `TreeTable` renders its empty slot while waiting for dynamically supplied columns.
- Production ESM and UMD builds preserve component methods on template refs, including components without an explicit `defineExpose`.
- Mounting a second app or changing its local theme no longer replaces another app's theme configuration. Global preset updates and document styles are still shared.
- Ripple and Tooltip can generate IDs in browsers without `Object.hasOwn`.
- `Tooltip` no longer keeps the old hover or focus listeners when its `event` argument or modifiers change. Before, after switching from `hover` to `focus` it still opened on hover, and moving the mouse away closed it while the element had focus. ([#608](https://github.com/openvi-foundation/openvue/issues/608))
- `Button` stays disabled while `loading` is `true` even when `disabled` is explicitly set to `false`. ([#249](https://github.com/openvi-foundation/openvue/issues/249))
- `MultiSelect`, `TreeSelect` and `Tree` open faster with many options or nodes. ([#297](https://github.com/openvi-foundation/openvue/issues/297))
- `InputNumber` keyboard shortcuts for select all, copy, cut and paste now work in Safari, cut removes the selected text, and pasting a formatted number such as `1,234` works. ([#65](https://github.com/openvi-foundation/openvue/issues/65))
- `PanelMenu` no longer keeps an item highlighted after you click it and move the mouse away. The focus highlight now shows only when you use the keyboard. ([#66](https://github.com/openvi-foundation/openvue/issues/66))
- `Slider` left and right arrow keys now move the handle the way they point in RTL. ([#726](https://github.com/openvi-foundation/openvue/issues/726))
- A disabled `Slider` can no longer be focused with Tab or changed with the keyboard. ([#744](https://github.com/openvi-foundation/openvue/issues/744))
- `AutoComplete` with `forceSelection` selects only the option you click. Before, when the typed text matched another option's label, e.g. "Berlin" while clicking "Berlin 2", that option was selected first and both emitted `update:modelValue` and `option-select`. ([#600](https://github.com/openvi-foundation/openvue/issues/600))
- `Select` keeps showing the selected option when you type a filter that hides it. Before, the placeholder was shown until the filter was cleared. ([#584](https://github.com/openvi-foundation/openvue/issues/584))
- `OrderList`, `PickList` and `Listbox` with `multiple` are no longer slow with many selected objects and no `dataKey`. ([#730](https://github.com/openvi-foundation/openvue/issues/730))
- `TreeSelect` with a preselected value now expands only the parents of the selected node. Before, it could also expand sibling branches that come before it. ([#750](https://github.com/openvi-foundation/openvue/issues/750))
- `DataTable` with a `selectionMode="multiple"` column stays fast with many selected rows. If selected rows are copies, such as rows loaded again from a server, set `dataKey` to get the speedup. With `dataKey`, row checkboxes also update when you change a `ref` or `reactive` selection array in place. ([#729](https://github.com/openvi-foundation/openvue/issues/729))
- Showcase: dark mode covers the whole page when `<html>` has other classes, such as ones a browser extension adds. Before, only the components turned dark. ([#756](https://github.com/openvi-foundation/openvue/pull/756))
- OpenVolt: the CSS variables example in the Vite and Nuxt setup docs suggests `:root.app-dark` for dark mode. Before, it suggested `:root[class="app-dark"]`, which stops matching when `<html>` has other classes. ([#758](https://github.com/openvi-foundation/openvue/pull/758))

## [1.3.0] - 2026-12-27

### Added

- Added `inverted` prop to `Slider` that places the maximum value at the start and the minimum value at the end. ([#726](https://github.com/openvi-foundation/openvue/issues/726))
- Added `ticks` prop to `Slider` that shows a tick mark at every step. ([#634](https://github.com/openvi-foundation/openvue/issues/634))

### Changed

- `DataTable` header checkbox for a `selectionMode="multiple"` column now follows the same rule as the row checkboxes. With `dataKey`, rows are matched by their `dataKey` value, compared as strings, even with `compareSelectionBy="equals"`. Without `dataKey`, clicking a row or its checkbox no longer picks up in-place changes (for example with `push`) to a `shallowRef` or `markRaw` selection array. Replace the array instead: `selected.value = [...selected.value, item]`. Arrays in a `ref` or `reactive` are not affected. ([#729](https://github.com/openvi-foundation/openvue/issues/729))
- The Nide preset has clearer borders, hover and focus styles, and 14px text in more components. It comes from `@openuxkit/themes` 1.3.1.

### Fixed

- `Tooltip` no longer keeps the old hover or focus listeners when its `event` argument or modifiers change. Before, after switching from `hover` to `focus` it still opened on hover, and moving the mouse away closed it while the element had focus. ([#608](https://github.com/openvi-foundation/openvue/issues/608))
- `Button` stays disabled while `loading` is `true` even when `disabled` is explicitly set to `false`. ([#249](https://github.com/openvi-foundation/openvue/issues/249))
- `MultiSelect`, `TreeSelect` and `Tree` open faster with many options or nodes. ([#297](https://github.com/openvi-foundation/openvue/issues/297))
- `InputNumber` keyboard shortcuts for select all, copy, cut and paste now work in Safari, cut removes the selected text, and pasting a formatted number such as `1,234` works. ([#65](https://github.com/openvi-foundation/openvue/issues/65))
- `PanelMenu` no longer keeps an item highlighted after you click it and move the mouse away. The focus highlight now shows only when you use the keyboard. ([#66](https://github.com/openvi-foundation/openvue/issues/66))
- `Slider` left and right arrow keys now move the handle the way they point in RTL. ([#726](https://github.com/openvi-foundation/openvue/issues/726))
- A disabled `Slider` can no longer be focused with Tab or changed with the keyboard. ([#744](https://github.com/openvi-foundation/openvue/issues/744))
- `AutoComplete` with `forceSelection` selects only the option you click. Before, when the typed text matched another option's label, e.g. "Berlin" while clicking "Berlin 2", that option was selected first and both emitted `update:modelValue` and `option-select`. ([#600](https://github.com/openvi-foundation/openvue/issues/600))
- `Select` keeps showing the selected option when you type a filter that hides it. Before, the placeholder was shown until the filter was cleared. ([#584](https://github.com/openvi-foundation/openvue/issues/584))
- `OrderList`, `PickList` and `Listbox` with `multiple` are no longer slow with many selected objects and no `dataKey`. ([#730](https://github.com/openvi-foundation/openvue/issues/730))
- `TreeSelect` with a preselected value now expands only the parents of the selected node. Before, it could also expand sibling branches that come before it. ([#750](https://github.com/openvi-foundation/openvue/issues/750))
- `DataTable` with a `selectionMode="multiple"` column stays fast with many selected rows. If selected rows are copies, such as rows loaded again from a server, set `dataKey` to get the speedup. With `dataKey`, row checkboxes also update when you change a `ref` or `reactive` selection array in place. ([#729](https://github.com/openvi-foundation/openvue/issues/729))
- Showcase: dark mode covers the whole page when `<html>` has other classes, such as ones a browser extension adds. Before, only the components turned dark. ([#756](https://github.com/openvi-foundation/openvue/pull/756))
- OpenVolt: the CSS variables example in the Vite and Nuxt setup docs suggests `:root.app-dark` for dark mode. Before, it suggested `:root[class="app-dark"]`, which stops matching when `<html>` has other classes. ([#758](https://github.com/openvi-foundation/openvue/pull/758))
- `ColorPicker` now shows the right color for 3-digit hex values such as `fff`. Before, `fff` was shown as blue. ([#288](https://github.com/openvi-foundation/openvue/issues/288))
- `AutoComplete` now moves to the first suggestion when you press an arrow key while composing text with an IME, such as Korean. Before, the highlight was cleared right away. ([#361](https://github.com/openvi-foundation/openvue/issues/361))

## [1.2.0] - 2026-11-24

### Changed

- `Listbox` and `AutoComplete` with `multiple`, and `MultiSelect`, no longer react when you change the selected values array in place (for example with `push`) if that array is a `shallowRef` or `markRaw` array. Replace the array instead: `selected.value = [...selected.value, item]`. Arrays in a `ref` or `reactive` are not affected. `MultiSelect` chip labels follow the same rule for the `options` array. ([#560](https://github.com/openvi-foundation/openvue/issues/560), [#64](https://github.com/openvi-foundation/openvue/issues/64), [#728](https://github.com/openvi-foundation/openvue/issues/728))
- `Chart` passes `data` and `options` to Chart.js as plain objects instead of reactive proxies. If you change the chart instance from `getChart()` or the `loaded` event directly, call `chart.update()` afterwards. Changing the `data` and `options` props works as before. ([#306](https://github.com/openvi-foundation/openvue/issues/306))
- `TieredMenu`, `ContextMenu`, `Menubar` and `MegaMenu` keep the open submenu while the mouse moves diagonally towards it, instead of switching to the items the pointer passes over. ([#60](https://github.com/openvi-foundation/openvue/issues/60))

### Fixed

- `Listbox`, `MultiSelect` and `AutoComplete` stay fast with many selected values. For example, selecting all of 100,000 options in `MultiSelect` no longer freezes the page. If `v-model` holds objects, set `optionValue` or `dataKey` to get the speedup. ([#560](https://github.com/openvi-foundation/openvue/issues/560), [#64](https://github.com/openvi-foundation/openvue/issues/64), [#728](https://github.com/openvi-foundation/openvue/issues/728))
- `Select`, `MultiSelect`, `AutoComplete`, `CascadeSelect`, `TreeSelect` and `DatePicker` work with an overlay component, such as a `Select`, `DatePicker` or `Popover`, in their header or footer slot. Picking a value there selects it and keeps the outer panel open, and a click outside closes the inner overlay first. ([#571](https://github.com/openvi-foundation/openvue/issues/571), [#719](https://github.com/openvi-foundation/openvue/issues/719), [#720](https://github.com/openvi-foundation/openvue/issues/720), [#731](https://github.com/openvi-foundation/openvue/issues/731), [#733](https://github.com/openvi-foundation/openvue/issues/733), [#736](https://github.com/openvi-foundation/openvue/issues/736))
- The same components now close on an outside click while their panel contains an expanded `Panel` or `Accordion`.
- `TreeSelect` closes on the first outside click after you click its header, footer or empty message, instead of needing a second click. ([#735](https://github.com/openvi-foundation/openvue/issues/735))
- `Chart` no longer keeps the CPU busy with a stacked chart and `parsing: false`. ([#306](https://github.com/openvi-foundation/openvue/issues/306))
- `Slider` snaps to the nearest step, so the first and last steps are easy to reach. `PageUp` and `PageDown` move by ten steps, and it emits only when the value changes. ([#633](https://github.com/openvi-foundation/openvue/issues/633))
- `InputNumber` accepts digits in the locale's own numbering system, such as Persian digits with `locale="fa-IR"`, and no longer drops the digit 1 in those locales. ([#197](https://github.com/openvi-foundation/openvue/issues/197))
- `InputNumber` in `currency` mode reads typed numbers correctly when the currency symbol contains a dot. For example, typing 2 with `AED` and `locale="ar-AE"` no longer gives 200. ([#257](https://github.com/openvi-foundation/openvue/issues/257), [#267](https://github.com/openvi-foundation/openvue/issues/267))
- `InputOtp` handles the `Delete` key. It removes the character in the current field, keeps the focus there and moves the following characters back, so pressing it again keeps deleting. ([#529](https://github.com/openvi-foundation/openvue/issues/529))
- `TabList` no longer throws an error when its state changes after it is unmounted. ([#723](https://github.com/openvi-foundation/openvue/issues/723))
- `Password` no longer sets `aria-expanded` on its input, which failed accessibility checks such as axe, and its strength overlay no longer has `role="dialog"`. ([#132](https://github.com/openvi-foundation/openvue/issues/132))

## [1.1.1] - 2026-11-04

### Added

- Added `inputId` prop to `FileUpload` that sets the `id` of its file input.

### Fixed

- `InputNumber` no longer rounds the value you type. A number past `Number.MAX_SAFE_INTEGER` is emitted as an exact decimal string instead of a rounded number, every other value is still emitted as a number, and the emitted value always matches what the field shows. ([#490](https://github.com/openvi-foundation/openvue/issues/490))

## [1.1.0] - 2026-10-29

### Added

- New `openvolt-vue` CLI. `npx openvolt-vue add Button` copies OpenVolt components into your project. The components ship inside the package, so they always match your openvue version.
- Showcase: the Theme Builder at `/theme`, a quicker way into theming than the Designer. Pick one of a dozen curated styles that span all five base presets, or set the base, primary and surface colours (including any hex colour, expanded to a full palette), font and root size, corner radius, density, input variant, focus ring, motion, ripple, shadows, backdrop and disabled opacity yourself, previewed in light and dark mode. The whole page is the preview: a grid of components and the landing page's sample applications restyle as you change settings, and the theme you choose then dresses the whole documentation site. The curated styles are also one click away in the top bar's colour configurator, and a compact version of the builder in the home page hero changes the base, colour, font and corners in place. The export is three small files (the preset as a diff against its base, `main.js` or `nuxt.config.ts`, and a stylesheet for typography), with copy, download, a share link whose URL is the complete theme, and _Copy for AI agent_, a short prompt with the theme files and the one setup change, for a coding agent adding the theme to an existing project. _Refine in the Theme Designer_ hands the result to the Theme Designer for token-level edits. Everything runs in the browser; the only requests that leave the page are for fonts, from Google Fonts.
- Nide, a fifth theme preset: a neutral palette with a near-black primary (near-white in dark mode), hairline borders, soft 3px focus rings, segmented Tabs and SelectButton, card-style toasts and bordered messages. Controls are compact (14px text in 36px buttons and fields at the default 16px root), so Nide renders smaller than the other presets; checkboxes and radio buttons are 18px, and 16px in the small size. Use it like any other preset with `import Nide from '@openvue/themes/nide'`, or as a foundation in the Theme Designer. It is layered on Aura's tokens and comes from `@openuxkit/themes` 1.2.0, so both `@openvue/themes` and `@openuxkit/themes` include it (`umd/nide.min.js` for CDN use).

### Fixed

- Fix populating time in DatePicker when using 24-hour format
- `DatePicker` previous and next buttons now tell screen reader users where they navigate to, e.g. "Next Month, November 2026" instead of just "Next Month". The labels reuse existing locale keys, so translations need no changes. ([#679](https://github.com/openvi-foundation/openvue/pull/679))
- `DatePicker` time picker now announces the new time to screen readers when the hour, minute, second or AM/PM changes. ([#679](https://github.com/openvi-foundation/openvue/pull/679))
- `InputChips` no longer types the separator into the input when a duplicate chip is rejected. ([#602](https://github.com/openvi-foundation/openvue/issues/602))
- `InputNumber` no longer changes the number you type after an initial `0`. With a suffix such as `" kg"` the second digit cleared the field, and in currency fields typing `1250` into `$0.00` gave `$1.25`. Contributed by [@AntekOlszewski](https://github.com/AntekOlszewski). ([#665](https://github.com/openvi-foundation/openvue/pull/665))
- Fix InputMask update:modelValue emitting stale value upon clearing when unmask is set to true.
- Inputs inside a `Form` with `initialValues` no longer jump back to the initial value when cleared. ([#686](https://github.com/openvi-foundation/openvue/pull/686))
- Pressing tab no longer toggles options in MultiSelect. Tabbing past a MultiSelect after mount doesn't toggle the first option anymore either.
- The `RadioButton` dot no longer sits a pixel off-centre at fractional display scaling such as 125% or 175%. The dot is now drawn at the icon's `font-size` (the `radiobutton.icon.size` tokens) on a layer covering the whole ring. Custom CSS that sizes `.p-radiobutton-icon` with `width` and `height` keeps working for dots up to the token size; to make the dot larger than that, set `font-size` or the tokens instead.
- Fix MultiSelect label showing null for values missing from options
- `Tree` lazy loading now works while filtering: `node-expand` and `node-collapse` pass the node from `value` instead of a filtered copy. ([#585](https://github.com/openvi-foundation/openvue/issues/585))

## [1.0.0] - 2026-09-10

The first stable release. The public API is what OpenVue commits to for the 1.x line, and the packages now publish under the `latest` dist-tag, so a plain `npm install openvue` gives you 1.0.0 instead of a prerelease. From here the project follows semantic versioning: additions go in minor releases, fixes in patch releases, and anything that breaks your code waits for 2.0.

### Added

- `TreeTable` gains the filtering modes `DataTable` already had. A new `filterDisplay` prop turns on either a filter row under the header (`"row"`) or a filter menu with advanced multi-constraint rules (`"menu"`), and `globalFilterFields`, `filterInputProps` and `filterButtonProps` come with it. The filter styles and their design tokens ship in every preset, so Aura, Lara, Material and Nora all style the new filter UI. ([#638](https://github.com/openvi-foundation/openvue/issues/638))
- The Theme Designer, a visual editor for the theming API, is now part of the showcase. Pick a preset as a foundation, edit primitive, semantic and per-component tokens, watch the documentation site restyle as you type, then export the result as an ordinary preset file. It is MIT licensed like the rest of OpenVue, with no account, no license key, no theme limit and no paid tier. It makes no network requests: themes are kept in your browser's local storage and every export, share link and migration is computed on your machine. Open it from the sliders icon in the top bar. ([#655](https://github.com/openvi-foundation/openvue/pull/655))
- Showcase: a components gallery, reachable from the landing page and the footer, with a live preview on every card.
- Showcase: an application template, Deni.
- The contributors who have helped build OpenVue are now credited in the README and kept up to date automatically.

### Changed

- `@openvue/migrate` no longer adds an automatic `primevue` -> `openvue` dependency override. It is not needed for a normal migration; add one yourself if a leftover package still requires `primevue`. ([#639](https://github.com/openvi-foundation/openvue/issues/639))
- The `@openuxkit/styles` and `@openuxkit/themes` engine packages are upgraded to 1.1.0, which is where the TreeTable filter styles and the two `Toast` and `Image` fixes below come from.
- Showcase: a reworked navigation bar and landing hero, the full footer on every page, and fuller SEO metadata across the site.
- Volt: `AccordionHeader` imported its two chevron icons under each other's names, which cancelled out against a matching swap in the template. Both are corrected, so the code now says what it does. Rendering is unchanged. Contributed by [@wahpiangle](https://github.com/wahpiangle). ([#650](https://github.com/openvi-foundation/openvue/pull/650))

### Fixed

- `DataTable` keeps a resized column width attached to its own column when columns are hidden or shown. Widths were stored positionally, so hiding a column shifted every width after it onto the wrong column. Widths are now tracked per column, remapped as the visible set changes, and persisted that way, so a reload no longer pairs a stored width with the wrong column. A column is tracked when it has a `columnKey` or a `field` that is unique among the visible columns; grouped headers and columns that share a field keep the previous positional behaviour, and state written by earlier versions is still restored. Contributed by [@pupuking723](https://github.com/pupuking723). ([#627](https://github.com/openvi-foundation/openvue/pull/627))
- `TreeTable` no longer sorts a column when you click that column's filter menu button. The button sits inside the sortable header, so opening a filter menu also reordered the rows underneath it.
- `ContextMenu`, `MegaMenu`, `Menubar` and `TieredMenu` no longer set `aria-level` on their items. The attribute is not valid on the `menuitem` role and made screen readers announce a nesting depth that is not part of the menu pattern. ([#645](https://github.com/openvi-foundation/openvue/pull/645))
- `Toast` no longer nudges the messages under it in the last frame of a dismissal. A leaving message collapsed its height and margin but held on to its border width, so the rest of the stack shifted by a couple of pixels as it vanished, and the animation did not keep its final frame. The border now collapses with everything else and the animation holds where it ends.
- `Toast` and `Image` apply their backdrop blur in Safari and other WebKit browsers, which still need the `-webkit-backdrop-filter` prefix. The surface behind a toast and the toolbar over an image preview were rendering unblurred there.
- Showcase: dates in the landing page tables render identically in every timezone, instead of shifting by a day depending on where you are.
- Showcase: the homepage stays indexable when the client render fails, so a transient error no longer costs the page its search listing.
- Showcase: the error page and several landing sections no longer overflow horizontally on narrow viewports.

## [1.0.0-rc.0] - 2026-08-18

The first release candidate. The version moves from `0.7.0-beta.0` to `1.0.0-rc.0`: the public API is what we intend to ship as 1.0, and from here we only take bug fixes and documentation until the stable release. Packages are published under the `rc` dist-tag. Report anything that looks like a regression, that is exactly what a release candidate is for.

### Added

- `VirtualScroller` gains a `getItemSize` prop, a callback that returns an item's height by index, so a list whose rows are not all the same height can still be virtualized. ([#621](https://github.com/openvi-foundation/openvue/pull/621))
- Showcase: a Playground tab on the form components, the button components, and the panel components (Accordion, Card, DeferredContent, Divider, Fieldset, Panel, ScrollPanel, Splitter, Stepper, Tabs and Toolbar). Each one generates the code for whatever you set up in it, as a complete single file component in both the Composition and Options API. ([#622](https://github.com/openvi-foundation/openvue/pull/622), [#623](https://github.com/openvi-foundation/openvue/pull/623), [#624](https://github.com/openvi-foundation/openvue/pull/624))
- Showcase: a guide for migrating charts from PrimeVue.

### Changed

- The `@openuxkit/*` engine packages are upgraded to 1.0.0.
- Showcase: the icons page is built on `@openvue/openicons` and restructured around the two OpenIcons formats. ([#37](https://github.com/openvi-foundation/openvue/pull/37))
- Showcase: the introduction and contribution pages are rewritten, and Components now sits above Configuration in the sidebar.

### Fixed

- `DataTable` supports subheader row grouping together with virtual scrolling. Group headers and footers are measured rather than assumed to be the same height as a row, so grouped rows no longer drift out of position while scrolling. Contributed by [@Tamas-hi](https://github.com/Tamas-hi). ([#621](https://github.com/openvi-foundation/openvue/pull/621))
- `BlockUI` always removes its mask when unblocked. Blocking and unblocking in quick succession, or unmounting the component while the leave animation was still running, could leave a mask covering the page and swallowing every click. The mask is now also cleaned up when the component unmounts. ([#626](https://github.com/openvi-foundation/openvue/pull/626))
- Showcase: the `Toast` documentation covers removing a single message by its id, and the Multiple demo no longer calls a method that does not exist. ([#628](https://github.com/openvi-foundation/openvue/pull/628), [#629](https://github.com/openvi-foundation/openvue/pull/629))
- `DataTable`'s advanced filter menu stays open while you use an overlay inside it, such as the match mode `Select`, a `MultiSelect` or a `DatePicker`. The menu recognises a nested overlay through its attribute selector, so being appended to the body no longer makes it look like an outside click. `Select` additionally announces the interaction on mousedown, since it commits an option and hides its overlay before the browser dispatches the click, which also fixes a `Select` nested in a `Popover`. ([#630](https://github.com/openvi-foundation/openvue/issues/630))

## [0.7.0-beta.0] - 2026-08-03

The version jumps from `0.0.1-beta.1` to `0.7.0-beta.0` to reflect the project's actual maturity. Nothing was released between the two. Packages remain pre-1.0 and continue to be published under the `beta` dist-tag.

### Added

- `Chart` now follows the active theme, reading colors, fonts, grid and border values from the design tokens instead of relying on Chart.js defaults, and restyling itself when the preset changes or dark mode is toggled. Controlled by a new `themed` prop, enabled by default.
- `Chart` ships TypeScript definitions.
- `Password` gains `showPasswordLabel` and `hidePasswordLabel` props for labelling the mask toggle.
- `chart.js` and `quill` are declared as optional `peerDependencies`, so package managers surface the expected version instead of leaving it undocumented.
- `Chart` logs an actionable error when `chart.js` is not installed, rather than failing silently.
- Showcase: a chart playground covering every chart type, a reworked landing hero, topbar and footer, and an About page.
- `SECURITY.md` describing how to report a vulnerability.
- `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1).
- This changelog, backfilled with the release history from alpha.1 onward.

### Changed

- Documentation links in TypeScript definitions now point to openvue.dev instead of primevue.org, so editor tooltips reference the maintained docs.
- `Chart` requires Chart.js 4.5 or newer.
- Charts pick up a default look derived from the theme. Existing charts that relied on Chart.js default styling will look different; pass `:themed="false"` to opt out.

### Removed

- **Breaking:** `Chart`'s `generateLegend()` method. It called a Chart.js 2 API that has not existed since Chart.js 3, so it threw whenever it was called. Use the `plugins` option to customise legends.

### Fixed

- `Chart`'s `getCanvas()` returned `undefined` because it read a property that was never assigned.
- `Chart` no longer builds an instance against a detached canvas when the component unmounts before the async `chart.js` import resolves.
- `Chart` now reflects replaced `data` and `options` objects, which previously did not reach the underlying instance.
- The `Password` mask toggle fired twice when a custom slot was used.
- The show/hide and clear buttons on `Password` are now keyboard accessible.

## [0.0.1-beta.1] - 2026-07-27

### Changed

- Replaced the `@primeuix/*` engine dependencies with the forked `@openuxkit/*` packages (`styled`, `utils`, `styles`, `themes`, `forms`, `mcp`), completing the move off upstream packages. Theme presets and the public theming API continue to come from `@openvue/themes`; `@openuxkit/themes` supplies `/tokens` and `/types`.
- `@openvue/migrate` now rewrites `@primeuix/*` imports to `@openuxkit/*` as part of a migration.
- Showcase theming documentation updated for the OpenUXKit packages.

## [0.0.1-beta.0] - 2026-07-23

### Changed

- Promoted the packages from alpha to beta. The component API is considered stable from this point; remaining work is polish toward a stable release.
- Refined the `@openvue/migrate` CLI output and styling.

### Fixed

- Typo on the showcase About page.

## [0.0.1-alpha.5] - 2026-07-23

### Added

- End-to-end consumer test suite covering real Vite, Nuxt, Laravel (Vite and Inertia), and Volt projects, exercised in CI on every pull request. Packages are packed as tarballs and installed the way a consumer would install them.
- `scripts/verify-package-contracts.mjs` and `scripts/verify-dist.mjs`, which fail the build if a published artifact still references `primevue`.

### Changed

- `@openvue/migrate` is now interactive: it prints a plan covering the detected package manager, the PrimeVue version, and every file it will touch, then asks for confirmation before writing.

## [0.0.1-alpha.4] - 2026-07-20

### Added

- UMD build and CDN support, so OpenVue can be used from a `<script>` tag without a bundler.
- CDN setup documentation on the showcase.

## [0.0.1-alpha.3] - 2026-07-20

### Fixed

- `@openvue/auto-import-resolver` resolved components to `primevue/...` paths instead of `openvue/...`.
- The `openvue` root barrel (`index.mjs` / `index.d.ts`) still self-referenced `primevue/...`, which broke Vite resolution and produced `Module '"openvue"' has no exported member 'useToast'` under `tsc`.
- The `@openvue/icons` barrel generator still emitted `@primevue/icons/...` templates, regenerating a broken barrel on every build.

## [0.0.1-alpha.2] - 2026-07-17

### Added

- Announcement page on openvue.dev covering the fork, the roadmap, and install instructions.

## [0.0.1-alpha.1] - 2026-07-17

First OpenVue release, forked from PrimeVue 4.5.5.

### Added

- `@openvue/migrate`, a CLI that moves a PrimeVue v4 project to OpenVue in one command. It renames dependencies, rewrites imports across JavaScript, TypeScript, Vue, Astro, and MDX, adds a compatibility override so third-party packages that still depend on PrimeVue keep resolving, and reports anything needing manual attention. Supports npm, pnpm, Yarn, Bun, and monorepos, with `--dry`, sources-only, no-install, no-alias, and force modes. Refuses to run against a dirty Git tree unless forced.
- Contributing guide and OpenVue issue templates.

### Changed

- Renamed the published packages: `primevue` is now `openvue`, and `@primevue/*` is now `@openvue/*`.
- Rebranded the showcase as OpenVue, with a fork notice explaining the project's relationship to PrimeVue, and removed the PrimeTek commercial pages and assets.
- License copyright updated for the fork. The project remains MIT.

[unreleased]: https://github.com/openvi-foundation/openvue/compare/2.0.0-rc.1...HEAD
[2.0.0-rc.1]: https://github.com/openvi-foundation/openvue/compare/2.0.0-rc.0...2.0.0-rc.1
[2.0.0-rc.0]: https://github.com/openvi-foundation/openvue/compare/1.2.0...2.0.0-rc.0
[1.3.0]: https://github.com/openvi-foundation/openvue/compare/1.2.0...1.3.0
[1.2.0]: https://github.com/openvi-foundation/openvue/compare/1.1.1...1.2.0
[1.1.1]: https://github.com/openvi-foundation/openvue/compare/1.1.0...1.1.1
[1.1.0]: https://github.com/openvi-foundation/openvue/compare/1.0.0...1.1.0
[1.0.0]: https://github.com/openvi-foundation/openvue/compare/1.0.0-rc.0...1.0.0
[1.0.0-rc.0]: https://github.com/openvi-foundation/openvue/compare/0.7.0-beta.0...1.0.0-rc.0
[0.7.0-beta.0]: https://github.com/openvi-foundation/openvue/compare/0.0.1-beta.1...0.7.0-beta.0
[0.0.1-beta.1]: https://github.com/openvi-foundation/openvue/compare/0.0.1-beta.0...0.0.1-beta.1
[0.0.1-beta.0]: https://github.com/openvi-foundation/openvue/compare/0.0.1-alpha.5...0.0.1-beta.0
[0.0.1-alpha.5]: https://github.com/openvi-foundation/openvue/compare/0.0.1-alpha.4...0.0.1-alpha.5
[0.0.1-alpha.4]: https://github.com/openvi-foundation/openvue/compare/0.0.1-alpha.3...0.0.1-alpha.4
[0.0.1-alpha.3]: https://github.com/openvi-foundation/openvue/compare/0.0.1-alpha.2...0.0.1-alpha.3
[0.0.1-alpha.2]: https://github.com/openvi-foundation/openvue/compare/0.0.1-alpha.1...0.0.1-alpha.2
[0.0.1-alpha.1]: https://github.com/openvi-foundation/openvue/releases/tag/0.0.1-alpha.1
