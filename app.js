import { DEFAULT_HOURS, GEAR, LABS, OPT_OUT_TEMPLATE, PRIVACY_GUIDE, TIERS, basicGear, costPerStudent, premiumGear } from './labs.js';
import { MAX_ELEVATION_M, MIN_ELEVATION_M, clampElevation, elevationMetrics, inspiredO2MmHg } from './model.js';

const $ = (id) => document.getElementById(id);

/** Set gas symbols with a subscript 2 (SpO2, PIO2, CO2, VO2, O2). */
const chem = (text) => text.replace(/\b(SpO|PIO|VO|CO|O)2\b/g, '$1<sub>2</sub>');
const list = (items) => `<ul>${items.map((i) => `<li>${chem(i)}</li>`).join('')}</ul>`;

const NAMES = {
  heat: 'Heat',
  terrain: 'Metabolism',
  snorkel: 'Breath-hold',
  karting: 'G-forces',
  altitude: 'Altitude',
  archery: 'Archery',
};
const HOME_TITLE = document.title;
const ELEVATION_PRESETS = [0, 1500, 2000, 3000, 4500];

let tier = 'wearable';
let hours = DEFAULT_HOURS;
let elevationM = 2000;
let openLabId = null;
let homeScrollY = 0;

/**
 * Destination-aware ThemeToggle: icon and label always indicate where the next click takes you.
 */
function initThemeToggle() {
  const btn = $('themeToggle');
  if (!btn) return;
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const ICONS = {
    sun: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    monitor: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>',
  };

  const getChoice = () => {
    try {
      const v = localStorage.getItem('rw-field-labs:theme');
      return v === 'light' || v === 'dark' ? v : 'system';
    } catch {
      return 'system';
    }
  };

  const nextOf = (choice) => {
    const sysDark = mql.matches;
    if (choice === 'system') return sysDark ? 'light' : 'dark';
    if (choice === 'dark') return sysDark ? 'system' : 'light';
    return sysDark ? 'dark' : 'system';
  };

  const sync = () => {
    const next = nextOf(getChoice());
    const label =
      next === 'light'
        ? 'Switch to light theme'
        : next === 'dark'
          ? 'Switch to dark theme'
          : 'Switch to system theme';
    btn.innerHTML = next === 'light' ? ICONS.sun : next === 'dark' ? ICONS.moon : ICONS.monitor;
    btn.title = label;
    btn.setAttribute('aria-label', label);
  };

  btn.addEventListener('click', () => {
    const next = nextOf(getChoice());
    if (next === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('rw-field-labs:theme', next);
    } catch {}
    sync();
  });

  mql.addEventListener('change', sync);
  sync();
}

function buildAltitudeCurveSvg(currentM) {
  const w = 420;
  const h = 210;
  const pad = { l: 44, r: 16, t: 30, b: 30 };
  const maxP = 155;
  const minP = 70;
  const xOf = (elev) => pad.l + (elev / MAX_ELEVATION_M) * (w - pad.l - pad.r);
  const yOf = (p) => pad.t + ((maxP - p) / (maxP - minP)) * (h - pad.t - pad.b);
  const pts = [];
  for (let elev = 0; elev <= MAX_ELEVATION_M; elev += 250) {
    pts.push(`${xOf(elev).toFixed(1)},${yOf(inspiredO2MmHg(elev)).toFixed(1)}`);
  }
  const cx = xOf(currentM).toFixed(1);
  const cy = yOf(inspiredO2MmHg(currentM)).toFixed(1);
  const grid = [150, 125, 100, 75]
    .map(
      (p) =>
        `<line x1="${pad.l}" y1="${yOf(p).toFixed(1)}" x2="${w - pad.r}" y2="${yOf(p).toFixed(1)}" stroke="var(--hair)" />
         <text x="${pad.l - 8}" y="${(yOf(p) + 5).toFixed(1)}" text-anchor="end">${p}</text>`,
    )
    .join('');
  return `
    <svg class="calcChartSvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Inspired oxygen pressure falls from 149 mmHg at sea level to 75 mmHg at 5,000 meters" font-size="14" fill="var(--sub)">
      <text x="0" y="14">Inspired oxygen pressure (mmHg)</text>
      ${grid}
      <text x="${pad.l}" y="${h - 6}">0 m</text>
      <text x="${xOf(2500).toFixed(1)}" y="${h - 6}" text-anchor="middle">2,500 m</text>
      <text x="${w - pad.r}" y="${h - 6}" text-anchor="end">5,000 m</text>
      <polyline fill="none" stroke="var(--link)" stroke-width="3" stroke-linejoin="round" points="${pts.join(' ')}" />
      <line x1="${cx}" y1="${pad.t}" x2="${cx}" y2="${h - pad.b}" stroke="var(--sub)" stroke-dasharray="4 4" />
      <circle cx="${cx}" cy="${cy}" r="6" fill="var(--link)" stroke="var(--card)" stroke-width="2" />
    </svg>`;
}

function calculatorMarkup() {
  return `
    <section id="elevation" class="panel calcPanel" aria-labelledby="calc-h">
      <h2 id="calc-h">Elevation calculator</h2>
      <div class="calc">
        <div>
          <div class="calcRow">
            <label for="elev-num">Elevation in meters</label>
            <input id="elev-num" class="calcNumInput" type="number" inputmode="numeric" min="${MIN_ELEVATION_M}" max="${MAX_ELEVATION_M}" step="any" value="${elevationM}" aria-describedby="elev-error" />
          </div>
          <input id="elev-range" class="calcRange" type="range" min="${MIN_ELEVATION_M}" max="${MAX_ELEVATION_M}" step="50" value="${elevationM}" aria-label="Elevation slider in meters" />
          <div class="calcPresets" role="group" aria-label="Elevation presets">
            ${ELEVATION_PRESETS.map((p) => `<button type="button" class="calcPresetBtn" data-elev-preset="${p}">${p.toLocaleString('en-US')} m</button>`).join('')}
          </div>
          <p id="elev-error" class="calcError" role="status"></p>
          <dl class="calcMetrics" aria-live="polite">
            <div><dt>Inspired PO<sub>2</sub></dt><dd id="calc-pio2"></dd></div>
            <div><dt>Share of sea level</dt><dd id="calc-share"></dd></div>
            <div><dt>Barometric pressure</dt><dd id="calc-pb"></dd></div>
            <div><dt>Sea-level equivalent O<sub>2</sub></dt><dd id="calc-eff"></dd></div>
          </dl>
        </div>
        <div>
          <div id="calc-chart"></div>
          <p id="calc-context"></p>
          <p class="fine">PIO<sub>2</sub> = 0.2093 &times; (barometric pressure &minus; 47 mmHg of water vapor at 37 &deg;C). The air is 20.93% oxygen at every elevation. Only its pressure changes.</p>
        </div>
      </div>
    </section>`;
}

function renderAltitude() {
  if (!$('elevation')) return;
  const m = elevationMetrics(elevationM);
  $('elev-range').value = String(m.elevationM);
  if (document.activeElement !== $('elev-num')) $('elev-num').value = String(m.elevationM);
  $('calc-pio2').textContent = `${Math.round(m.inspiredO2MmHg)} mmHg`;
  $('calc-share').textContent = `${Math.round(m.seaLevelSharePct)}%`;
  $('calc-pb').textContent = `${Math.round(m.pressureMmHg)} mmHg`;
  $('calc-eff').textContent = `${m.effectiveO2Pct.toFixed(1)}%`;
  $('calc-context').innerHTML = chem(m.context);
  $('calc-chart').innerHTML = buildAltitudeCurveSvg(m.elevationM);
  for (const btn of document.querySelectorAll('[data-elev-preset]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.elevPreset) === m.elevationM));
  }
}

function setElevation(value) {
  elevationM = clampElevation(Number(value));
  $('elev-error').textContent = '';
  renderAltitude();
}

function radios(name, legend, options, current) {
  return `
    <fieldset class="choice">
      <legend>${legend}</legend>
      ${options
        .map(
          (o) =>
            `<label><input type="radio" name="${name}" value="${o.value}" ${String(o.value) === String(current) ? 'checked' : ''} /><span>${o.label}</span></label>`,
        )
        .join('')}
    </fieldset>`;
}

const hoursFor = (lab) => (lab.sessions[hours] ? hours : DEFAULT_HOURS);

function sessionMarkup(lab) {
  const s = lab.sessions[hoursFor(lab)];
  return `
    <p>${chem(s.note)}</p>
    <ol class="steps">${s.steps.map(([min, text]) => `<li><b>${min} min</b><span>${chem(text)}</span></li>`).join('')}</ol>
    ${lab.before ? `<p><strong>Before the session.</strong> ${lab.before}</p>` : ''}
    <p class="fine">${lab.noThree ? `${lab.noThree} ` : ''}Times are planning estimates. They leave out travel and changing.</p>`;
}

function priceLine(lab) {
  const cost = costPerStudent([lab], tier);
  if (tier === 'phone') return cost ? `About $${cost} per student, in groups of four` : 'Nothing to buy beyond students’ own phones';
  return `About $${cost} per student, or $${costPerStudent([lab], tier, 1)} if a group of four shares one Polar H10`;
}

const STRAP_CARE = 'https://support.polar.com/us-en/support/maintenance_of_heart_rate_sensor_with_textile_strap';

function kitMarkup(lab) {
  const t = TIERS.find((x) => x.id === tier);
  return `
    <p class="meta">${priceLine(lab)}</p>
    ${t.intro ? `<p>${t.intro}</p>` : ''}
    ${list(lab.kit[tier])}
    ${lab.limits?.[tier] ? `<p class="limit"><strong>What this kit can’t do.</strong> ${chem(lab.limits[tier])}</p>` : ''}
    ${tier !== 'phone' && lab.ownDevice ? '<p class="fine">A student’s own watch, ring or band can replace some of the Polar H10s in this lab. Keep one H10 in each group as the reference. <a href="#own-devices">How to poll students</a></p>' : ''}
    ${tier === 'phone' ? '' : `<p class="fine">If students share a Polar H10, wash the strap between users. <a href="${STRAP_CARE}" target="_blank" rel="noreferrer">Polar’s care instructions</a></p>`}`;
}

function renderLab(lab) {
  const idx = LABS.indexOf(lab);
  const prev = LABS[idx - 1];
  const next = LABS[idx + 1];
  const lengths = [1, 2, 3].filter((h) => lab.sessions[h]).map((h) => ({ value: h, label: h === 1 ? '1 hour' : `${h} hours` }));
  const art = document.querySelector(`#row-${lab.id} .art`)?.outerHTML ?? '';

  $('lab-view').innerHTML = `
    <article class="wrap labPage">
      <div class="labTools"><a href="#labs">All six labs</a><button type="button" class="btn" id="print-lab">Print this lab</button></div>
      <header class="labHero">
        <div>
          <p class="meta">Lab ${idx + 1}, ${NAMES[lab.id]}. ${lab.setting}</p>
          <h1 tabindex="-1" id="lab-title">${chem(lab.question)}</h1>
        </div>
        <div class="labArt">${art}</div>
      </header>
      <p class="why">${chem(lab.why)}</p>
      <section class="panel" aria-label="Session plan">
        ${radios('hours', 'Session plan', lengths, hoursFor(lab))}
        <div id="session" aria-live="polite">${sessionMarkup(lab)}</div>
      </section>
      ${lab.calculator === 'altitude' ? calculatorMarkup() : ''}
      <div class="pair">
        <section class="panel"><h2>What students measure</h2>${list(lab.measure)}</section>
        <section class="panel" aria-label="Kit">
          ${radios('tier', 'Kit', TIERS.map((t) => ({ value: t.id, label: t.label })), tier)}
          <div id="kit" aria-live="polite">${kitMarkup(lab)}</div>
        </section>
      </div>
      <section class="lesson"><h2>What the wearable teaches</h2><p>${chem(lab.wearableLesson)}</p></section>
      <div class="pair">
        <section class="panel"><h2>Safety</h2>${list(lab.safety)}</section>
        <section class="panel"><h2>If a student opts out</h2><p>${chem(lab.optOut)}</p><p class="meta">The alternative is the same length and earns the same credit. No reason is needed.</p></section>
      </div>
      <section class="sources"><h2>Sources</h2><ol>${lab.sources
        .map((s) => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noreferrer">${s.label}</a>` : s.label}</li>`)
        .join('')}</ol></section>
      <nav class="pager" aria-label="Other labs">
        ${prev ? `<a class="btn" href="#${prev.id}">Lab ${idx}: ${NAMES[prev.id]}</a>` : '<span></span>'}
        ${next ? `<a class="btn" href="#${next.id}">Lab ${idx + 2}: ${NAMES[next.id]}</a>` : '<span></span>'}
      </nav>
    </article>`;
  renderAltitude();
}

/** The hash decides what shows: a lab id opens that lab, anything else is a section of the home page. */
function route({ initial = false } = {}) {
  const hash = window.location.hash.slice(1);
  const labId = hash === 'elevation' ? 'altitude' : hash;
  const lab = LABS.find((l) => l.id === labId);

  if (lab) {
    const changed = openLabId !== lab.id;
    openLabId = lab.id;
    $('home').hidden = true;
    $('lab-view').hidden = false;
    if (changed) renderLab(lab);
    document.title = `${NAMES[lab.id]} | Field Physiology Labs`;
    if (hash === 'elevation') $('elevation').scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    if (!initial) $('lab-title').focus({ preventScroll: true });
    return;
  }

  const cameFromLab = openLabId !== null;
  openLabId = null;
  $('home').hidden = false;
  $('lab-view').hidden = true;
  $('lab-view').innerHTML = '';
  document.title = HOME_TITLE;
  const target = hash && hash !== 'top' ? $(hash) : null;
  if (target?.tagName === 'DETAILS') target.open = true;
  if (target) target.scrollIntoView({ behavior: cameFromLab || initial ? 'instant' : 'smooth' });
  else if (hash === 'top') window.scrollTo({ top: 0 });
  else if (cameFromLab) window.scrollTo({ top: homeScrollY, behavior: 'instant' });
  if (cameFromLab) $('content').focus({ preventScroll: true });
}

/** What each kit contains, in the order the table shows them. */
function kitContents(labs) {
  const names = (ids) => ids.map((id) => GEAR[id].name);
  const extra = names(premiumGear(labs));
  return {
    phone: ['Phones', ...names(basicGear(labs))].join(', '),
    wearable: 'Basic kit, plus a Polar H10',
    lab: extra.length ? `Wearables, plus ${extra.join(', ')}` : 'Same gear as wearables',
  };
}

function renderHomeDetails() {
  $('optout').innerHTML = OPT_OUT_TEMPLATE.map((rule) => `<li>${rule}</li>`).join('');
  $('privacy-guide').innerHTML = PRIVACY_GUIDE.map(
    (p) => `
      <div><h3>${p.law}</h3>
        <dl><dt>What it covers</dt><dd>${p.covers}</dd><dt>In a teaching lab</dt><dd>${p.classroom}</dd></dl>
        <p><a href="${p.link.url}" target="_blank" rel="noreferrer">${p.link.label}</a></p>
      </div>`,
  ).join('');
  const row = (name, labs) => {
    const contents = kitContents(labs);
    return `<tr role="row"><th scope="row" role="rowheader">${name}</th>${TIERS.map(
      (t) => `<td role="cell"><span class="tierName" aria-hidden="true">${t.label}</span><b>$${costPerStudent(labs, t.id)}</b><span>${contents[t.id]}</span></td>`,
    ).join('')}</tr>`;
  };
  $('kit-costs').innerHTML = `
    <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Lab</th>${TIERS.map((t) => `<th scope="col" role="columnheader">${t.label}</th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${LABS.map((lab) => row(NAMES[lab.id], [lab])).join('')}</tbody>
    <tfoot role="rowgroup">${row('All six labs', LABS)}</tfoot>`;
  const sharedCosts = LABS.filter((l) => l.ownDevice).map((l) => costPerStudent([l], 'wearable', 1));
  $('shared-low').textContent = Math.min(...sharedCosts);
  $('shared-high').textContent = Math.max(...sharedCosts);
  const { h10, ...sharedGear } = GEAR;
  const heat = LABS.find((l) => l.id === 'heat');
  $('cost-notes').innerHTML = [
    `Each student has their own ${h10.name}, at $${h10.price}.`,
    `Groups of four share everything else, so the cost per student is a quarter of the full price: ${Object.values(sharedGear).map((g) => `${g.name} $${g.price}`).join(', ')}.`,
    `For example, wearables for the heat lab cost $${h10.price} plus a quarter of $${GEAR.scale.price}, or about $${costPerStudent([heat], 'wearable')}.`,
    'The price for all six labs counts each item once, because the labs reuse the same gear.',
    `If a group shares one ${h10.name}, its cost falls to about $${Math.round(h10.price / 4)} per student.`,
    'Prices are approximate US retail in December 2026, rounded to the nearest dollar. They leave out students’ own phones and watches, entry fees, kart and bow hire, and transport.',
  ].map((n) => `<li>${n}</li>`).join('');
}

document.addEventListener('click', (e) => {
  if (e.target.closest('.skip')) {
    e.preventDefault();
    $('content').focus();
    return;
  }
  if (openLabId === null && e.target.closest('a[href^="#"]')) homeScrollY = window.scrollY;
  if (e.target.closest('#print-lab')) window.print();
  const preset = e.target.closest('[data-elev-preset]');
  if (preset) setElevation(preset.dataset.elevPreset);
});

$('lab-view').addEventListener('change', (e) => {
  const lab = LABS.find((l) => l.id === openLabId);
  if (e.target.name === 'hours') {
    hours = Number(e.target.value);
    $('session').innerHTML = sessionMarkup(lab);
  }
  if (e.target.name === 'tier') {
    tier = e.target.value;
    $('kit').innerHTML = kitMarkup(lab);
  }
});

$('lab-view').addEventListener('input', (e) => {
  if (e.target.id === 'elev-range') setElevation(e.target.value);
  if (e.target.id === 'elev-num') {
    const raw = e.target.value.trim();
    const v = Number(raw);
    if (raw !== '' && v >= MIN_ELEVATION_M && v <= MAX_ELEVATION_M) setElevation(v);
    else $('elev-error').textContent = 'Enter an elevation from 0 to 5,000 m.';
  }
});

$('lab-view').addEventListener('focusout', (e) => {
  if (e.target.id !== 'elev-num') return;
  e.target.value = String(elevationM);
  $('elev-error').textContent = '';
});

window.addEventListener('hashchange', () => route());

initThemeToggle();
renderHomeDetails();
route({ initial: true });
