export const clean = value => String(value ?? '').trim();
export const unique = values => [...new Set(values)];

export function readCollection() {
    const read = id => JSON.parse(document.getElementById(id).textContent);
    const source = read('closure-records-data');
    const config = read('closure-records-config');
    if (!Array.isArray(source) || !config?.terms?.closure_type) {
        throw new Error('Collection metadata or controlled vocabulary is missing.');
    }

    const records = source.filter(record => /^cl[-_]\d+$/i.test(clean(record.objectid)) && !clean(record.parentid));
    const values = (record, field) => unique(clean(record[field]).split(';').map(clean).filter(Boolean)
        .map(term => {
            const aliases = config.aliases?.[field];
            return aliases && Object.hasOwn(aliases, term) ? aliases[term] : term;
        }));
    const children = new Map();
    for (const record of source) {
        const parent = clean(record.parentid);
        if (parent) {
            if (!children.has(parent)) children.set(parent, []);
            children.get(parent).push(record);
        }
    }
    return {source, config, records, values, children};
}
