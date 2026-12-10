import { LABS, OPT_OUT_TEMPLATE, PRIVACY_GUIDE, TIERS } from './labs.js';
import { MAX_ELEVATION_M, MIN_ELEVATION_M, clampElevation, elevationMetrics, inspiredO2MmHg } from './model.js';

const $ = (id) => document.getElementById(id);
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

const LAB_TAB_LABELS = {
  heat: 'Heat',
  terrain: 'Metabolism',
  snorkel: 'Dive Reflex',
  karting: 'G-Forces',
  altitude: 'Altitude',
  archery: 'Archery',
};

let tier = 'phone';
let elevationM = 2000;
let activeLabId = resolveInitialLabId();

const ELEVATION_PRESETS = [0, 1500, 2000, 3000, 4500];

function resolveInitialLabId() {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'elevation') return 'altitude';
  if (LABS.some((l) => l.id === hash)) return hash;
  return LABS[0].id;
}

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
  const w = 360;
  const h = 112;
  const padL = 38;
  const padR = 14;
  const padT = 12;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxP = 155;
  const minP = 70;

  const xOf = (elev) => padL + (elev / MAX_ELEVATION_M) * plotW;
  const yOf = (pio2) => padT + ((maxP - pio2) / (maxP - minP)) * plotH;

  const pts = [];
  for (let elev = 0; elev <= MAX_ELEVATION_M; elev += 250) {
    pts.push(`${xOf(elev).toFixed(1)},${yOf(inspiredO2MmHg(elev)).toFixed(1)}`);
  }

  const curPio2 = inspiredO2MmHg(currentM);
  const cx = xOf(currentM);
  const cy = yOf(curPio2);

  return `
    <svg class="calcChartSvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Inspired oxygen partial pressure from 0 to 5,000 meters">
      <line x1="${padL}" y1="${yOf(150).toFixed(1)}" x2="${w - padR}" y2="${yOf(150).toFixed(1)}" stroke="var(--border)" stroke-width="1" />
      <line x1="${padL}" y1="${yOf(110).toFixed(1)}" x2="${w - padR}" y2="${yOf(110).toFixed(1)}" stroke="var(--border)" stroke-width="1" />
      <line x1="${padL}" y1="${yOf(75).toFixed(1)}" x2="${w - padR}" y2="${yOf(75).toFixed(1)}" stroke="var(--border)" stroke-width="1" />
      <text x="${padL - 6}" y="${(yOf(150) + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--muted)">150</text>
      <text x="${padL - 6}" y="${(yOf(110) + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--muted)">110</text>
      <text x="${padL - 6}" y="${(yOf(75) + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--muted)">75</text>
      <text x="${padL}" y="${h - 5}" text-anchor="start" font-size="9.5" fill="var(--muted)">0 m</text>
      <text x="${xOf(2500).toFixed(1)}" y="${h - 5}" text-anchor="middle" font-size="9.5" fill="var(--muted)">2,500 m</text>
      <text x="${w - padR}" y="${h - 5}" text-anchor="end" font-size="9.5" fill="var(--muted)">5,000 m</text>
      <polyline fill="none" stroke="var(--violet-accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="${pts.join(' ')}" />
      <line x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(1)}" y2="${h - padB}" stroke="var(--violet-border)" stroke-width="1.2" stroke-dasharray="3 3" />
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.8" fill="var(--violet-accent)" stroke="var(--surface-1)" stroke-width="2" />
    </svg>`;
}

function altitudeCalculatorMarkup() {
  return `
    <div id="elevation" class="embeddedCalc" aria-labelledby="calc-heading">
      <div class="embeddedCalcHead">
        <p id="calc-heading" class="embeddedCalcTitle">Interactive Elevation &amp; Barometric Calculator</p>
        <span class="badgeMeta">20.93% ambient O<sub>2</sub></span>
      </div>
      <div class="embeddedCalcBody">
        <div class="embeddedCalcLeft">
          <div class="calcControls">
            <div class="calcControlHead">
              <label class="calcControlLabel" for="elev-range">Elevation</label>
              <div class="calcNumGroup">
                <input id="elev-num" class="calcNumInput" type="number" min="0" max="5000" step="100" value="${elevationM}" aria-label="Elevation in meters" />
                <span class="calcUnit">m</span>
              </div>
            </div>
            <input id="elev-range" class="calcRange" type="range" min="0" max="5000" step="100" value="${elevationM}" aria-label="Elevation slider in meters" />
            <div id="elev-presets" class="calcPresets" aria-label="Elevation presets"></div>
          </div>

          <div class="calcMetrics" aria-live="polite">
            <div class="calcTile">
              <span class="calcTileLabel">Inspired PO<sub>2</sub></span>
              <span class="calcTileValue calcTileValueAccent" id="calc-pio2"></span>
            </div>
            <div class="calcTile">
              <span class="calcTileLabel">Share of sea-level PIO<sub>2</sub></span>
              <span class="calcTileValue" id="calc-share"></span>
            </div>
            <div class="calcTile">
              <span class="calcTileLabel">Barometric pressure (P<sub>B</sub>)</span>
              <span class="calcTileValue" id="calc-pb"></span>
            </div>
            <div class="calcTile">
              <span class="calcTileLabel">Sea-level equiv. O<sub>2</sub></span>
              <span class="calcTileValue" id="calc-eff"></span>
            </div>
          </div>
        </div>

        <div class="embeddedCalcRight">
          <div class="calcChartWrap" id="calc-chart"></div>
          <p class="calcContext" id="calc-context"></p>
          <p class="calcFormulaNote">
            P<sub>IO2</sub> = 0.2093 &times; (P<sub>B</sub> &minus; 47 mmHg water vapor at 37 &deg;C). Air remains 20.93% O<sub>2</sub> by volume; lower P<sub>B</sub> reduces P<sub>IO2</sub> to the same level as breathing the sea-level equivalent O<sub>2</sub>% shown at left.
          </p>
        </div>
      </div>
    </div>`;
}

function renderAltitude() {
  const m = elevationMetrics(elevationM);
  const pio2Rounded = Math.round(m.inspiredO2MmHg);
  const shareRounded = Math.round(m.seaLevelSharePct);
  const pbRounded = Math.round(m.pressureMmHg);
  const effO2Formatted = m.effectiveO2Pct.toFixed(1);

  if ($('kpi-pio2')) {
    $('kpi-pio2').textContent = `${pio2Rounded} mmHg`;
    $('kpi-pio2-sub').textContent = `${shareRounded}% of sea-level PIO2 at ${m.elevationM.toLocaleString()} m`;
  }

  if ($('elev-range') && Number($('elev-range').value) !== m.elevationM) {
    $('elev-range').value = String(m.elevationM);
  }
  if ($('elev-num') && document.activeElement !== $('elev-num')) {
    $('elev-num').value = String(m.elevationM);
  }

  if ($('calc-pio2')) {
    $('calc-pio2').innerHTML = `${pio2Rounded} <span class="calcTileUnit">mmHg</span>`;
    $('calc-share').textContent = `${shareRounded}%`;
    $('calc-pb').innerHTML = `${pbRounded} <span class="calcTileUnit">mmHg</span>`;
    $('calc-eff').textContent = `${effO2Formatted}%`;
    $('calc-context').textContent = m.context;
    $('calc-chart').innerHTML = buildAltitudeCurveSvg(m.elevationM);
  }

  if ($('elev-presets')) {
    $('elev-presets').innerHTML = ELEVATION_PRESETS.map(
      (p) =>
        `<button type="button" class="calcPresetBtn" data-elev-preset="${p}" aria-pressed="${p === m.elevationM}">${p.toLocaleString()} m</button>`,
    ).join('');
  }
}

function renderTiers() {
  const activeTier = TIERS.find((t) => t.id === tier);
  $('tiers').innerHTML = TIERS.map(
    (t, idx) =>
      `<button type="button" role="radio" aria-checked="${t.id === tier}" data-tier="${t.id}">Tier ${idx + 1} &middot; ${t.label}</button>`,
  ).join('');
  $('tier-note').textContent = activeTier.note;
  if ($('kpi-tier-name')) {
    $('kpi-tier-name').textContent = activeTier.label;
  }
}

function renderTabList() {
  const activeIndex = LABS.findIndex((l) => l.id === activeLabId);
  if ($('active-lab-counter')) {
    $('active-lab-counter').textContent = `Lab ${activeIndex + 1} of ${LABS.length}`;
  }

  $('lab-tabs').innerHTML = LABS.map((lab, i) => {
    const selected = lab.id === activeLabId;
    const numStr = String(i + 1).padStart(2, '0');
    const shortName = LAB_TAB_LABELS[lab.id] ?? lab.title.split(':')[0];
    return `
      <button
        type="button"
        role="tab"
        class="labTabBtn"
        id="tab-${lab.id}"
        data-lab-tab="${lab.id}"
        aria-selected="${selected}"
        aria-controls="lab-panel"
        tabindex="${selected ? '0' : '-1'}"
      >
        <span class="labTabMeta">
          <span class="labTabNum">Lab ${numStr}</span>
          ${lab.calculator === 'altitude' ? '<span class="labTabBadge">Live Calc</span>' : ''}
        </span>
        <span class="labTabName">${shortName}</span>
      </button>`;
  }).join('');
}

function renderActiveLab() {
  const idx = Math.max(0, LABS.findIndex((l) => l.id === activeLabId));
  const lab = LABS[idx];
  const prevLab = idx > 0 ? LABS[idx - 1] : null;
  const nextLab = idx < LABS.length - 1 ? LABS[idx + 1] : null;
  const numStr = String(idx + 1).padStart(2, '0');
  const shortTopic = (LAB_TAB_LABELS[lab.id] ?? lab.title.split(':')[0]).toUpperCase();
  const tierLabel = TIERS.find((t) => t.id === tier).label;

  const sourcesHtml = lab.sources
    ? `<details class="sources">
         <summary>Sources (${lab.sources.length})</summary>
         <ol>${lab.sources
           .map((s) => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noreferrer">${s.label}</a>` : s.label}</li>`)
           .join('')}</ol>
       </details>`
    : '';

  const prevLabel = prevLab ? `&larr; ${String(idx).padStart(2, '0')} &middot; ${LAB_TAB_LABELS[prevLab.id]}` : '&larr; First lab';
  const nextLabel = nextLab ? `${String(idx + 2).padStart(2, '0')} &middot; ${LAB_TAB_LABELS[nextLab.id]} &rarr;` : 'Last lab &rarr;';

  $('lab-panel-host').innerHTML = `
    <article
      class="panel lab"
      id="lab-panel"
      role="tabpanel"
      aria-labelledby="tab-${lab.id}"
      tabindex="0"
    >
      <div>
        <div class="labTop">
          <span class="labBadge">Lab ${numStr} &middot; ${shortTopic}</span>
          <p class="labSetting">${lab.setting}</p>
        </div>
        <h3 class="labTitle" id="${lab.id}-h">${lab.title}</h3>
      </div>
      <p class="question">${lab.question}</p>
      <p class="labWhy">${lab.why}</p>
      ${lab.calculator === 'altitude' ? altitudeCalculatorMarkup() : ''}
      <div class="cols">
        <div class="subCard">
          <h3>What students measure</h3>
          ${list(lab.measure)}
        </div>
        <div class="subCard">
          <h3>Kit: ${tierLabel}</h3>
          ${list(lab.kit[tier])}
        </div>
      </div>
      <p class="callout"><strong>The wearable lesson.</strong> ${lab.wearableLesson}</p>
      <div class="cols">
        <div class="safetyBox">
          <h3>Safety protocol</h3>
          ${list(lab.safety)}
        </div>
        <div class="optOutBox">
          <h4>If a student opts out</h4>
          <p>${lab.optOut}</p>
        </div>
      </div>
      ${sourcesHtml}
      <div class="labPager" aria-label="Lab pagination">
        <button
          type="button"
          class="labPagerBtn"
          ${prevLab ? `data-lab-nav="${prevLab.id}"` : 'disabled'}
        >${prevLabel}</button>
        <span class="badgeMeta">${idx + 1} / ${LABS.length}</span>
        <button
          type="button"
          class="labPagerBtn"
          ${nextLab ? `data-lab-nav="${nextLab.id}"` : 'disabled'}
        >${nextLabel}</button>
      </div>
    </article>`;

  if (lab.calculator === 'altitude') {
    renderAltitude();
  }
}

function selectLab(id, { updateHash = true, focusTab = false, scrollToSection = false } = {}) {
  if (!LABS.some((l) => l.id === id)) return;
  activeLabId = id;
  renderTabList();
  renderActiveLab();
  if (updateHash && window.location.hash !== `#${id}`) {
    history.replaceState(null, '', `#${id}`);
  }
  if (focusTab) {
    const tabBtn = $(`tab-${id}`);
    if (tabBtn) tabBtn.focus();
  }
  if (scrollToSection) {
    const host = $('labs-section');
    if (host) host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderOptOutAndPrivacy() {
  $('optout').innerHTML = OPT_OUT_TEMPLATE.map(
    (rule, idx) => `
      <li class="optOutRule">
        <span class="optOutNum" aria-hidden="true">${idx + 1}</span>
        <span>${rule}</span>
      </li>`,
  ).join('');

  $('privacy-table').innerHTML = `
    <thead>
      <tr>
        <th>Rule</th>
        <th>What it covers</th>
        <th>In a teaching lab</th>
        <th>Official source</th>
      </tr>
    </thead>
    <tbody>
      ${PRIVACY_GUIDE.map(
        (p) => `
        <tr>
          <th scope="row">${p.law}</th>
          <td>${p.covers}</td>
          <td>${p.classroom}</td>
          <td><a href="${p.link.url}" target="_blank" rel="noreferrer">${p.link.label}</a></td>
        </tr>`,
      ).join('')}
    </tbody>`;
}

function setElevation(nextVal) {
  const v = Number(nextVal);
  if (!Number.isFinite(v)) return;
  elevationM = clampElevation(v);
  renderAltitude();
}

$('tiers').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tier]');
  if (!b) return;
  tier = b.dataset.tier;
  renderTiers();
  renderActiveLab();
});

$('lab-tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lab-tab]');
  if (!b) return;
  selectLab(b.dataset.labTab);
});

$('lab-tabs').addEventListener('keydown', (e) => {
  const idx = LABS.findIndex((l) => l.id === activeLabId);
  if (idx < 0) return;
  let nextIdx = null;
  if (e.key === 'ArrowRight') nextIdx = (idx + 1) % LABS.length;
  else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + LABS.length) % LABS.length;
  else if (e.key === 'Home') nextIdx = 0;
  else if (e.key === 'End') nextIdx = LABS.length - 1;
  if (nextIdx === null) return;
  e.preventDefault();
  selectLab(LABS[nextIdx].id, { focusTab: true });
});

$('lab-panel-host').addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-lab-nav]');
  if (navBtn) {
    selectLab(navBtn.dataset.labNav, { scrollToSection: true });
    return;
  }
  const presetBtn = e.target.closest('[data-elev-preset]');
  if (presetBtn) {
    setElevation(presetBtn.dataset.elevPreset);
  }
});

$('lab-panel-host').addEventListener('input', (e) => {
  if (e.target.id === 'elev-range') {
    setElevation(e.target.value);
    return;
  }
  if (e.target.id === 'elev-num') {
    const raw = e.target.value.trim();
    if (raw === '') return;
    const v = Number(raw);
    if (!Number.isFinite(v) || v < MIN_ELEVATION_M || v > MAX_ELEVATION_M) return;
    setElevation(v);
  }
});

$('lab-panel-host').addEventListener('focusout', (e) => {
  if (e.target.id === 'elev-num') {
    e.target.value = String(elevationM);
  }
});

function openElevationCalculator({ updateHash = true } = {}) {
  if (activeLabId !== 'altitude') {
    selectLab('altitude', { updateHash: false });
  }
  if (updateHash && window.location.hash !== '#elevation') {
    history.replaceState(null, '', '#elevation');
  }
  const el = $('elevation');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleHashNavigation() {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'elevation') {
    openElevationCalculator({ updateHash: false });
    return;
  }
  if (LABS.some((l) => l.id === hash) && activeLabId !== hash) {
    selectLab(hash, { updateHash: false, scrollToSection: true });
  }
}

$('kpi-pio2-btn')?.addEventListener('click', () => {
  openElevationCalculator();
});

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#elevation"]');
  if (!link) return;
  e.preventDefault();
  openElevationCalculator();
});

window.addEventListener('hashchange', handleHashNavigation);

initThemeToggle();
renderTiers();
renderTabList();
renderActiveLab();
renderAltitude();
renderOptOutAndPrivacy();
