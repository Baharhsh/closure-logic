import {clean, readCollection, unique} from './closure-records.js';

const byId = id => document.getElementById(id);
const root = byId('cl-story');
const status = byId('cl-load-status');
const htmlEntities = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => htmlEntities[character]);
const percent = (count, total) => total ? Math.round(100 * count / total) : 0;

// Schematic garment coordinates and label positions, in SVG units.
const locations = [
    ['Neckline', 200, 75, 150, 30],
    ['Shoulder (left/right)', 155, 92, 22, 77, 'Shoulder'],
    ['Chest (left/right)', 170, 130, 22, 138, 'Chest'],
    ['Center front/placket', 200, 165, 22, 199, 'Front/placket'],
    ['Cuff', 104, 202, 22, 250],
    ['Waistband', 200, 216, 22, 294],
    ['Fly', 200, 248, 22, 340],
    ['Inseam / leg', 209, 313, 22, 389],
    ['Heel/ankle (footwear)', 218, 416, 22, 440, 'Heel/ankle'],
    ['Center back', 450, 160, 520, 115],
    ['Sleeve/arm', 507, 143, 520, 200],
    ['Side seam', 484, 220, 520, 274]
];
const silhouette = (x, back) => `<g transform="translate(${x - 200} 0)" stroke="#927b9f" stroke-width="1.7" stroke-linejoin="round" fill="#eee5f0">
    <path d="M179 64 Q200 77 221 64 L247 78 276 96 305 183 278 203 253 141 247 212 153 212 147 141 122 203 95 183 124 96 153 78Z"/>
    <path d="M153 215 L247 215 246 272 232 388 208 388 200 275 192 388 168 388 154 272Z"/>
    <path d="M168 391 L192 391 192 417 161 417 Q155 407 168 391Z M208 391 L232 391 Q246 407 239 417 L208 417Z"/>
    <g fill="none" stroke="#b7a3c2">
    <path d="M153 78 L147 141 M247 78 L253 141 M153 224 H247 M200 275 V222"/>${back?'<path d="M200 77 V211 M157 235 Q176 250 190 235 M210 235 Q224 250 243 235"/>':'<path d="M200 77 V211 M160 118 H183 V143 H160Z M217 118 H240 V143 H217Z M160 225 Q170 248 188 246 M240 225 Q230 248 212 246"/>'}</g>
    </g>`;

const storyIcons = {
    adaptive: '<path d="M12 29 H25 V12 H39 V29 H52 V52 H12Z M27 31 L37 31 M32 26 V36"/>',
    medical: '<rect x="12" y="12" width="40" height="40" rx="10"/><path d="M32 22 V42 M22 32 H42"/>',
    protective: '<path d="M32 8 L53 16 V32 Q51 48 32 56 Q13 48 11 32 V16Z M22 32 L29 39 43 25"/>'
};

function onActivate(element, action) {
    element.addEventListener('click', action);
    if (element instanceof SVGElement) {
        element.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                action();
            }
        });
    }
}

function initialize() {
    const {config, records, values, children} = readCollection();
    const total = records.length;
    if (!total) {
        status.textContent = 'No closure records found in the active collection metadata.';
        return;
    }

    const has = (record, field, value) => values(record, field).includes(value);
    const count = (field, value, subset = records) => subset.filter(record => has(record, field, value)).length;
    const terms = field => unique(records.flatMap(record => values(record, field)));
    const ranked = field => terms(field).sort((a, b) => count(field, b) - count(field, a) || a.localeCompare(b));
    const blank = field => records.filter(record => !values(record, field).length).length;
    const typeNames = Object.keys(config.terms.closure_type);
    const categories = new Map(config.categories.map(category => [category.label, category]));
    const activeCategories = unique([...categories.keys(), ...terms('apparel_category')])
        .filter(category => count('apparel_category', category));
    const categoryName = category => categories.get(category)?.short || category;
    const categoryColor = category => categories.get(category)?.color || '#69616f';
    const categorySymbol = category => categories.get(category)?.symbol || '○';

    function showEvidence(subset, label, control, moveFocus = true) {
        root.querySelectorAll('[aria-pressed="true"]').forEach(element => element.setAttribute('aria-pressed', 'false'));
        if (control) {
            if (control.hasAttribute('aria-pressed')) control.setAttribute('aria-pressed', 'true');
            if (control.dataset.location) {
                root.querySelectorAll('[data-location]').forEach(element => {
                    if (element.dataset.location === control.dataset.location) element.setAttribute('aria-pressed', 'true');
                });
            }
            byId('cl-back').href = '#' + (control.closest('section[id]')?.id || 'cl-comparative');
        }

        const heading = byId('cl-selection');
        heading.textContent = label;
        byId('cl-selection-count').textContent = `${subset.length} of ${total} closure records (${percent(subset.length, total)}% of collection)`;
        byId('cl-records').innerHTML = subset.length ? subset.map((record, index) => {
            const id = clean(record.objectid);
            const child = children.get(id)?.[0];
            const title = record.title || record.closure_product_patent_name || id;
            const url = root.dataset.items + encodeURIComponent(id) + '.html';
            const garment = child?.title ? `<small>Garment: ${escape(child.title)}</small>` : '';
            return `<a class="cl-record" href="${escape(url)}">
                <small><b class="cl-list-num">${index + 1}.</b> ID: ${escape(id)} · ${escape(record.closure_type || 'Unclassified')} · ${escape(record.record_type)}</small>
                ${escape(title)} ${garment} <span aria-hidden="true">↗</span>
            </a>`;
        }).join('') : '<p class="cl-empty">No matching records in the current collection.</p>';

        if (moveFocus) {
            heading.focus({preventScroll: true});
            const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
            byId('cl-evidence-section').scrollIntoView({behavior: reducedMotion ? 'auto' : 'smooth', block: 'start'});
        }
    }

    const ids = records.map(record => clean(record.objectid).toLowerCase().replace('-', '_'));
    const duplicateIds = ids.length !== new Set(ids).size;
    const numbers = new Set(ids.map(id => Number(id.slice(3))));
    const largestId = Math.max(...numbers);
    const gaps = largestId <= 10000 ? Array.from({length: largestId}, (_, index) => index + 1)
        .filter(number => !numbers.has(number)).map(number => 'cl_' + String(number).padStart(3, '0')) : [];
    byId('cl-id-note').textContent = '';
    byId('cl-id-note').hidden = true;
    if (gaps.length || duplicateIds) {
        console.info('Closure Logic metadata diagnostics:', {missingIds: gaps, duplicateIds});
    }
    status.textContent = ''; // Diagnostics are reported in the developer console above.
    byId('cl-version').textContent = '';
    const metrics = [
        [total, 'closure records'],
        [typeNames.filter(type => count('closure_type', type)).length, 'of ' + typeNames.length + ' defined closure types represented'],
        [count('record_type', 'Commercial product'), 'commercial product records'],
        [count('record_type', 'Patents'), 'patent records']
    ];
    byId('cl-metrics').innerHTML = metrics.map(([number, label]) =>
        `<div class="cl-metric"><strong>${number}</strong><span>${label}</span></div>`).join('');

    const map = byId('cl-body-svg');
    const labels = [
        '<text x="200" y="18" text-anchor="middle" font-size="12" fill="#76627f" letter-spacing="2">FRONT</text>',
        '<text x="450" y="18" text-anchor="middle" font-size="12" fill="#76627f" letter-spacing="2">BACK</text>'
    ];
    const markers = locations.map(([term, x, y, labelX, labelY, label = term]) => {
        const quantity = count('closure_location', term);
        const radius = quantity ? Math.sqrt(quantity) * 4.6 : 4;
        const lineEnd = labelX === 22 ? labelX + 90 : labelX === 520 ? labelX - 10 : labelX;
        const textX = labelX === 150 ? labelX - 15 : labelX;
        return `<g role="button" tabindex="0" aria-pressed="false" aria-label="${escape(term)}: ${quantity} records" data-location="${escape(term)}">
            <title>${escape(term)}: ${quantity}</title>
            <path d="M${x} ${y} L${lineEnd} ${labelY - 4}" fill="none" stroke="#ab96b7" stroke-width="1"/>
            <circle cx="${x}" cy="${y}" r="${radius + 3}" fill="#faf7fb" stroke="#bca6c8"/>
            <circle cx="${x}" cy="${y}" r="${radius}" fill="${quantity ? '#287d78' : '#e9e0ed'}" opacity=".88"/>
            <text x="${x}" y="${y + 3.8}" text-anchor="middle" font-size="${quantity > 9 ? 11 : 10}" fill="${quantity ? 'white' : '#655a6b'}" font-weight="bold">${quantity}</text>
            <text x="${textX}" y="${labelY}" text-anchor="start" font-size="11" fill="#4c3c56">${escape(label)}</text>
        </g>`;
    });
    map.innerHTML = '<rect x="0" y="0" width="650" height="470" rx="12" fill="#faf7fb"/>' +
        labels.join('') + silhouette(200, false) + silhouette(450, true) + markers.join('');

    const locationList = ranked('closure_location');
    const maxLocationCount = locationList.length ? count('closure_location', locationList[0]) : 1;
    byId('cl-location-list').innerHTML = locationList.map(term => {
        const quantity = count('closure_location', term);
        return `<button type="button" class="cl-region" aria-pressed="false" data-location="${escape(term)}">
            <span>${escape(term)}<span class="cl-region-bar" style="--cl-bar-width: ${100 * quantity / maxLocationCount}%"></span></span>
            <strong>${quantity}</strong>
        </button>`;
    }).join('');
    root.querySelectorAll('[data-location]').forEach(control => onActivate(control, () => {
        const term = control.dataset.location;
        showEvidence(records.filter(record => has(record, 'closure_location', term)), term, control);
    }));
    byId('cl-location-note').textContent = 'The location index summarizes documented closure positions, including any locations outside the schematic.';
    const schematicCaption = [...(byId('cl-placement') || root).querySelectorAll('p')]
        .find(p => p.textContent.trim().startsWith('Schematic locations, not anatomical measurements.'));
    if (schematicCaption) schematicCaption.textContent = 'Schematic representation of closure locations, rather than anatomical measurements. Combined left/right regions are shown once; a record may contribute to multiple locations.';

    // Explain the scope of the three selected design examples before the cards.
    const stories = byId('cl-stories');
    const storyIntro = '<strong>Why these three contexts?</strong> Adaptive, medical and protective apparel illustrate different functional roles of closures: enabling dressing, providing clinical access and maintaining protective coverage. These are selected examples, not an exhaustive comparison of apparel categories.';
    const storyReading = '<strong>How to read the cards:</strong> Each percentage is the number of closure records coded for the stated design objective divided by all closure records in that primary apparel category, rounded to the nearest whole percent. The two most frequent closure types are listed for the entire category, not only the records matching the objective (ties at the cutoff are ordered alphabetically). Select the button to examine the matching records. A record may have multiple purposes. These figures describe the collection, not market prevalence or demonstrated effectiveness.';
    const originalIntro = [...(stories.closest('section') || stories.parentElement).querySelectorAll('p')]
        .find(p => p.textContent.includes('Compare selected documented design objectives'));
    if (originalIntro) {
        originalIntro.innerHTML = storyIntro;
        originalIntro.insertAdjacentHTML('afterend', `<p>${storyReading}</p>`);
    } else {
        stories.insertAdjacentHTML('beforebegin', `<p>${storyIntro}</p><p>${storyReading}</p>`);
    }

    stories.innerHTML = config.stories.map(({category, purpose, title, icon}, index) => {
        const subset = records.filter(record => has(record, 'apparel_category', category));
        const quantity = count('closure_purpose', purpose, subset);
        const top = ranked('closure_type').map(term => [term, count('closure_type', term, subset)])
            .filter(([, number]) => number).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 2);
        const list = top.map(([term, number]) => `${escape(term)} (${number})`).join('<br>');
        return `<article class="cl-case" style="--cl-category-color: ${escape(categoryColor(category))}">
            <svg class="cl-case-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${storyIcons[icon] || ''}</svg>
            <div class="cl-kicker">${escape(categoryName(category))} apparel</div>
            <h3>${escape(title)}</h3>
            <div class="cl-big">${subset.length ? percent(quantity, subset.length) + '%' : '—'}</div>
            <p>${quantity} of ${subset.length} ${escape(categoryName(category).toLowerCase())} apparel closure records are coded for ${escape(purpose.toLowerCase())}.</p>
            <p>${escape(config.terms.closure_purpose[purpose] || '')}</p>
            ${list ? `<p><strong>Most frequent closure types in this category</strong><br>${list}</p>` : ''}
            <button type="button" data-story="${index}" aria-pressed="false">View ${quantity} matching ${quantity === 1 ? 'record' : 'records'}</button>
        </article>`;
    }).join('');
    byId('cl-stories').querySelectorAll('button').forEach(control => onActivate(control, () => {
        const {category, purpose} = config.stories[Number(control.dataset.story)];
        const subset = records.filter(record => has(record, 'apparel_category', category) && has(record, 'closure_purpose', purpose));
        showEvidence(subset, categoryName(category) + ' · ' + purpose, control);
    }));

    const multiplePurposes = records.filter(record => values(record, 'closure_purpose').length > 1).length;
    byId('cl-multi').textContent = `${multiplePurposes} of ${total} records (${percent(multiplePurposes, total)}%) document more than one functional purpose.`;
    const categoryMarker = (category, className) => `<i class="${className}" style="--cat: ${escape(categoryColor(category))}" aria-hidden="true">${escape(categorySymbol(category))}</i>`;
    byId('cl-purpose-legend').innerHTML = activeCategories.map(category =>
        `<span>${categoryMarker(category, 'cl-key')}${escape(categoryName(category))}</span>`).join('');
    const primaryCategory = record => values(record, 'apparel_category')[0];
    byId('cl-purpose-list').innerHTML = ranked('closure_purpose').map(purpose => {
        const subset = records.filter(record => has(record, 'closure_purpose', purpose))
            .sort((a, b) => activeCategories.indexOf(primaryCategory(a)) - activeCategories.indexOf(primaryCategory(b)));
        const breakdown = activeCategories.map(category =>
            `${categoryName(category)}: ${count('apparel_category', category, subset)}`).join('; ');
        return `<button type="button" class="cl-purpose" data-purpose="${escape(purpose)}"
            aria-label="${escape(purpose + ': ' + subset.length + ' records. ' + breakdown)}" title="${escape(breakdown)}" aria-pressed="false">
            <span>${escape(purpose)}</span>
            <span class="cl-dots" aria-hidden="true">${subset.map(record => categoryMarker(primaryCategory(record), 'cl-dot')).join('')}</span>
            <span class="cl-count">${subset.length}</span>
        </button>`;
    }).join('');
    byId('cl-purpose-list').querySelectorAll('button').forEach(control => onActivate(control, () => {
        const purpose = control.dataset.purpose;
        showEvidence(records.filter(record => has(record, 'closure_purpose', purpose)), purpose, control);
    }));

    const matrixMode = byId('cl-matrix-mode');
    const matrixLevel = byId('cl-matrix-level');
    // Keep the two existing matrix modes, but make the individual types the default.
    const familyOption = [...matrixLevel.options].find(option => option.value === 'family');
    const typeOption = [...matrixLevel.options].find(option => option.value !== 'family' && option.value !== '');
    if (familyOption) familyOption.textContent = 'Closure family (analytical grouping)';
    if (typeOption) {
        typeOption.textContent = 'Individual closure types';
        matrixLevel.value = typeOption.value;
    }
    const familyEntries = Object.entries(config.families);
    const familyOf = type => familyEntries.find(([, types]) => types.includes(type))?.[0] || 'Other / unclassified';

    function renderMatrix() {
        const field = matrixMode.value;
        const byFamily = matrixLevel.value === 'family';
        const columns = field === 'apparel_category' ? activeCategories : ranked(field);
        const unlistedTypes = terms('closure_type').filter(term => !typeNames.includes(term));
        const rowLabels = byFamily ? Object.keys(config.families) : [...typeNames, ...unlistedTypes];
        if (byFamily && terms('closure_type').some(term => familyOf(term) === 'Other / unclassified')) {
            rowLabels.push('Other / unclassified');
        }
        if (blank('closure_type')) rowLabels.push('Unclassified');

        const rowTerms = record => {
            const types = values(record, 'closure_type');
            if (!types.length) return ['Unclassified'];
            return byFamily ? unique(types.map(familyOf)) : types;
        };
        const eligible = records.filter(record => values(record, 'closure_type').length && values(record, field).length);
        const denominator = eligible.length;
        const columnData = columns.map(label => ({
            label,
            total: count(field, label),
            eligible: count(field, label, eligible)
        }));
        const tableRows = rowLabels.map(label => {
            const subset = records.filter(record => rowTerms(record).includes(label));
            const rowEligible = eligible.filter(record => rowTerms(record).includes(label)).length;
            const cells = columnData.map(column => ({
                records: subset.filter(record => has(record, field, column.label)),
                expected: denominator ? rowEligible * column.eligible / denominator : 0
            }));
            const definition = byFamily ? (config.families[label] || []).join('; ') : config.terms.closure_type[label];
            return {label, total: subset.length, cells, definition};
        });
        const max = Math.max(1, ...tableRows.flatMap(row => row.cells.map(cell => cell.records.length)));
        const gaps = [];
        const headers = columnData.map(({label, total}) => `<th scope="col" title="${escape(label)}">
            ${escape(field === 'apparel_category' ? categoryName(label) : label)}<br><small>n=${total}</small>
        </th>`).join('');
        const body = tableRows.map((row, rowIndex) => {
            const details = row.definition ? `<details><summary>${byFamily ? 'Included closure types' : 'Definition'}</summary><small>${escape(row.definition)}</small></details>` : '';
            const cells = row.cells.map((cell, columnIndex) => {
                const quantity = cell.records.length;
                const column = columns[columnIndex];
                const label = `${row.label} × ${column}`;
                const isGap = quantity === 0 && cell.expected >= 2;
                if (isGap) gaps.push({label, expected: cell.expected});
                const color = field === 'apparel_category' ? categoryColor(column) : '#287d78';
                const bubble = quantity ? `<span class="cl-bubble" style="--cl-bubble-size: ${17 + 20 * Math.sqrt(quantity / max)}px; --cl-bubble-bg: ${escape(color)}">${quantity}</span>`
                    : '<span class="cl-zero">—</span>';
                const summary = row.label === 'Unclassified' || !denominator ? `${quantity} records` : `${quantity} records; expected ${cell.expected.toFixed(2)}`;
                return `<td${isGap ? ' class="cl-gap"' : ''}>
                    <button type="button" class="cl-cell" aria-pressed="false" data-row="${rowIndex}" data-column="${columnIndex}"
                        title="${escape(summary)}" aria-label="${escape(label + ': ' + summary)}">${bubble}</button>
                </td>`;
            }).join('');
            return `<tr><th scope="row">${escape(row.label)}${details}</th>${cells}<td class="cl-total">${row.total}</td></tr>`;
        }).join('');
        const totals = columnData.map(column => `<td class="cl-total">${column.total}</td>`).join('');
        byId('cl-matrix').innerHTML = `<table class="cl-matrix" style="--cl-matrix-min-width: ${Math.max(680, 210 + columns.length * 105)}px">
            <thead><tr><th scope="col">${byFamily ? 'Closure family' : 'Closure mechanism'}</th>${headers}<th scope="col">Total</th></tr></thead>
            <tbody>${body}<tr><th scope="row">Total</th>${totals}<td class="cl-total">${total}</td></tr></tbody>
        </table>`;
        byId('cl-matrix').querySelectorAll('.cl-cell').forEach(control => onActivate(control, () => {
            const row = tableRows[Number(control.dataset.row)];
            const column = Number(control.dataset.column);
            showEvidence(row.cells[column].records, row.label + ' × ' + columns[column], control);
        }));
        
        byId('cl-matrix-note').textContent = 'Counts represent closure records associated with each label. A record may contribute to multiple labels. Dashed cells identify combinations with zero observed records and an expected count of at least 2, for further investigation.';
        gaps.sort((a, b) => b.expected - a.expected);
        byId('cl-gap-list').innerHTML = gaps.length ? gaps.map(({label, expected}, index) =>
            `<button type="button" data-gap="${index}">${escape(label)} — 0 observed / ${expected.toFixed(2)} expected</button>`).join('')
            : '<p class="cl-caption">No combinations meet the exploratory screening criterion in this view.</p>';
        byId('cl-gap-list').querySelectorAll('button').forEach(control => onActivate(control, () => {
            showEvidence([], gaps[Number(control.dataset.gap)].label, control);
        }));
    }

    const matrixParams = new URLSearchParams(location.hash.slice(1));
    for (const [select, parameter] of [[matrixMode, 'matrix'], [matrixLevel, 'level']]) {
        if ([...select.options].some(option => option.value === matrixParams.get(parameter))) {
            select.value = matrixParams.get(parameter);
        }
        select.addEventListener('change', () => {
            renderMatrix();
            const params = new URLSearchParams({matrix: matrixMode.value, level: matrixLevel.value});
            history.replaceState(null, '', '#' + params);
        });
    }
    renderMatrix();

    const needSelect = byId('cl-need');
    const needTerms = ranked('user_access_need');
    needSelect.replaceChildren(...needTerms.map(term => new Option(term, term)));
    needSelect.disabled = !needTerms.length;
    const needButton = byId('cl-need-evidence');
    needButton.disabled = !needTerms.length;

    function renderNeed() {
        const need = needSelect.value;
        const subset = records.filter(record => has(record, 'user_access_need', need));
        byId('cl-need-count').textContent = need
            ? `${subset.length} of ${total} closure records (${percent(subset.length, total)}%) match this documented need.`
            : 'Select a user or access need to explore its associated records.';
        const groups = [['closure_type', 'Mechanisms'], ['closure_location', 'Locations'], ['closure_purpose', 'Design objectives']];
        byId('cl-need-results').innerHTML = need ? groups.map(([field, label]) => {
            const options = unique(subset.flatMap(record => values(record, field)))
                .map(term => [term, count(field, term, subset)]).sort((a, b) => b[1] - a[1]);
            const buttons = options.map(([term, quantity]) =>
                `<button type="button" data-field="${field}" data-value="${escape(term)}">${escape(term)} · ${quantity}</button>`).join('');
            return `<div><h3>${label}</h3>${buttons || '<p>No matching records for this selection.</p>'}</div>`;
        }).join('') : '';
        byId('cl-need-results').querySelectorAll('button').forEach(control => onActivate(control, () => {
            const {field, value} = control.dataset;
            showEvidence(subset.filter(record => has(record, field, value)), need + ' · ' + value, control);
        }));
        needButton.onclick = () => showEvidence(subset, need, needButton);
    }

    needSelect.addEventListener('change', renderNeed);
    renderNeed();

    const garments = new Map();
    for (const record of records) {
        for (const child of children.get(clean(record.objectid)) || []) {
            const brand = clean(child.brand_company).toLowerCase();
            const product = clean(child.garment_product_name).toLowerCase();
            if (!brand || !product) continue;
            const key = JSON.stringify([brand, product]);
            if (!garments.has(key)) garments.set(key, new Set());
            garments.get(key).add(record);
        }
    }
    const pairs = new Map();
    for (const subset of garments.values()) {
        const types = unique([...subset].flatMap(record => values(record, 'closure_type'))).sort();
        types.forEach((type, index) => {
            for (const other of types.slice(index + 1)) {
                const label = type + ' × ' + other;
                if (!pairs.has(label)) pairs.set(label, {label, count: 0, records: new Set()});
                const pair = pairs.get(label);
                pair.count++;
                for (const record of subset) {
                    if (has(record, 'closure_type', type) || has(record, 'closure_type', other)) pair.records.add(record);
                }
            }
        });
    }
    const pairList = [...pairs.values()].sort((a, b) => b.count - a.count);
    byId('cl-pairs').innerHTML = `<p class="cl-caption">${garments.size} linked garment–brand groups are represented. Each mechanism pair is counted once per group.</p>` +
        pairList.map(({label, count}, index) =>
            `<button type="button" class="cl-region" data-pair="${index}"><span>${escape(label)}</span><strong>${count}</strong></button>`).join('');
    byId('cl-pairs').querySelectorAll('button').forEach(control => onActivate(control, () => {
        const pair = pairList[Number(control.dataset.pair)];
        showEvidence([...pair.records], pair.label + ' · ' + pair.count + ' garment groups', control);
    }));

    const comparative = byId('cl-comparative');
    if (comparative) {
        const heading = [...comparative.querySelectorAll('h3')].find(h => h.textContent.trim() === 'Underrepresented combinations');
        if (heading) heading.textContent = 'Combinations for further investigation';
    }

    byId('cl-reset').addEventListener('click', () => showEvidence(records, 'All closure records', null, false));
    showEvidence(records, 'All closure records', null, false);
}

try {
    initialize();
} catch (error) {
    status.textContent = 'Collection analysis could not be loaded. Use Browse Closures to view the records.';
    console.error(error);
}
