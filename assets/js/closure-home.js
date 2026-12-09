import {readCollection} from './closure-records.js';

const home = document.getElementById('cl-home');
const find = selector => home.querySelector(selector);

function showStats(records, terms, values) {
    const typeTerms = new Set(terms);
    const typeCounts = new Map(terms.map(term => [term, 0]));
    let unclassified = 0;
    for (const record of records) {
        const types = values(record, 'closure_type').filter(type => typeTerms.has(type));
        if (!types.length) unclassified++;
        for (const type of types) typeCounts.set(type, typeCounts.get(type) + 1);
    }

    const stats = {
        total: records.length,
        defined: terms.length,
        commercial: records.filter(record => values(record, 'record_type').includes('Commercial product')).length,
        patents: records.filter(record => values(record, 'record_type').includes('Patents')).length
    };
    home.querySelectorAll('[data-stat]').forEach(element => {
        element.textContent = stats[element.dataset.stat];
    });
    const represented = [...typeCounts.values()].filter(Boolean).length;
    find('#clh-stat-note').textContent = `${represented} of ${terms.length} defined types represented. Counts refer to closure records.`;
    find('#clh-class-note').textContent = `${unclassified} of ${records.length} closure records have no classified mechanism. Garment and child records are excluded from counts.`;
    home.querySelectorAll('[data-type]').forEach(card => {
        const count = typeCounts.get(card.dataset.type) || 0;
        card.classList.toggle('clh-type-empty', count === 0);
        card.querySelector('.clh-count').textContent = count ? `${count} ${count === 1 ? 'record' : 'records'}` : 'No records yet';
    });
    find('#closure-stats').hidden = false;
}

try {
    const {records, config, values} = readCollection();
    showStats(records, Object.keys(config.terms.closure_type), values);
} catch (error) {
    console.error('Unable to load homepage collection counts.', error);
}
