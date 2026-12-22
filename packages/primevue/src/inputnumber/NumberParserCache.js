const parsers = new Map();
const patterns = ['_numeral', '_group', '_minusSign', '_decimal', '_currency', '_suffix', '_prefix'];

export function getParserKey(locale, options, prefix, suffix) {
    return JSON.stringify({ locale, options, prefix, suffix });
}

export function restoreParser(key, fields) {
    const entry = parsers.get(key);

    if (!entry) return false;
    Object.assign(fields, entry.values);
    // A global RegExp carries a mutable lastIndex, including during editing.
    for (const field of patterns) fields[field] = new RegExp(entry.sources[field], 'g');

    return true;
}

export function rememberParser(key, fields, numerals) {
    const index = new Map(numerals.map((digit, i) => [digit, i]));
    const { numberFormat, groupChar, prefixChar, suffixChar } = fields;
    const sources = Object.fromEntries(patterns.map((field) => [field, fields[field].source]));

    fields._index = index.get.bind(index);
    if (parsers.size >= 64) parsers.delete(parsers.keys().next().value);
    parsers.set(key, { sources, values: { numberFormat: Object.freeze(numberFormat), groupChar, prefixChar, suffixChar, _index: fields._index } });
}
