import { LABS, OPT_OUT_TEMPLATE, PRIVACY_GUIDE, TIERS, TRIPS } from './labs.js';
import { MAX_ELEVATION_M, MIN_ELEVATION_M, clampElevation, elevationMetrics, inspiredO2MmHg } from './model.js';

const $ = (id) => document.getElementById(id);
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

let tier = 'phone';
let elevationM = 2000;

const ACTIVE_2027_IDS = new Set(TRIPS[0]?.labs ?? []);
const ELEVATION_PRESETS = [0, 1500, 2000, 3000, 4500];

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
  const padT = 14;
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

function renderAltitude() {
  const m = elevationMetrics(elevationM);
  const pio2Rounded = Math.round(m.inspiredO2MmHg);
  const shareRounded = Math.round(m.seaLevelSharePct);
  const pbRounded = Math.round(m.pressureMmHg);
  const effO2Formatted = m.effectiveO2Pct.toFixed(1);

  if ($('kpi-pio2')) {
    $('kpi-pio2').textContent = `${pio2Rounded} mmHg`;
    $('kpi-pio2-sub').textContent = `${shareRounded}% of sea level at ${m.elevationM.toLocaleString()} m`;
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

  const inlineOut = $('altitude-inline-out');
  if (inlineOut) {
    inlineOut.innerHTML = `At <strong>${m.elevationM.toLocaleString()} m</strong>: air pressure <strong>${pbRounded} mmHg</strong>, inspired PO<sub>2</sub> <strong>${pio2Rounded} mmHg</strong> (<strong>${shareRounded}%</strong> of sea level, effective O<sub>2</sub> <strong>${effO2Formatted}%</strong>).`;
  }
}

function renderTiers() {
  const activeTier = TIERS.find((t) => t.id === tier);
  $('tiers').innerHTML = TIERS.map(
    (t) => `<button type="button" role="radio" aria-checked="${t.id === tier}" data-tier="${t.id}">${t.label}</button>`,
  ).join('');
  $('tier-note').textContent = activeTier.note;
  if ($('kpi-tier-name')) {
    $('kpi-tier-name').textContent = activeTier.label;
  }
}

function renderTrips() {
  $('trips').innerHTML = TRIPS.map((t) => {
    const activePills = t.labs.map((id) => {
      const lab = LABS.find((l) => l.id === id);
      const shortName = lab.title.split(':')[0];
      return `<a class="tripPill" href="#${lab.id}">${shortName}</a>`;
    });
    const restPills = LABS.filter((l) => !t.labs.includes(l.id)).map((lab) => {
      const shortName = lab.title.split(':')[0];
      return `<a class="tripPill tripPillMuted" href="#${lab.id}">${shortName} (route-dependent)</a>`;
    });
    return `
      <li class="tripItem">
        <strong>${t.year}, ${t.region}:</strong> Four core labs match the route; two wait for routes with altitude or a range.
        <div class="tripTagRow">${activePills.join('')}${restPills.join('')}</div>
      </li>`;
  }).join('');
}

function renderLabs() {
  const tierLabel = TIERS.find((t) => t.id === tier).label;
  $('labs').innerHTML = LABS.map((lab, i) => {
    const numStr = String(i + 1).padStart(2, '0');
    const shortTopic = lab.title.split(':')[0].toUpperCase();
    const on2027Route = ACTIVE_2027_IDS.has(lab.id);
    const routeTag = on2027Route
      ? '<span class="routeBadge routeBadgeActive">2027 route</span>'
      : '<span class="routeBadge">Route-dependent</span>';

    const altitudeBanner =
      lab.calculator === 'altitude'
        ? `<div class="altitudeInlineSync">
             <span id="altitude-inline-out"></span>
             <a href="#elevation-o2">Adjust elevation &uarr;</a>
           </div>`
        : '';

    const sourcesHtml = lab.sources
      ? `<details class="sources">
           <summary>Sources (${lab.sources.length})</summary>
           <ol>${lab.sources
             .map((s) => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noreferrer">${s.label}</a>` : s.label}</li>`)
             .join('')}</ol>
         </details>`
      : '';

    return `
      <article class="panel lab" id="${lab.id}" aria-labelledby="${lab.id}-h">
        <div>
          <div class="labTop">
            <span class="labBadge">Lab ${numStr} &middot; ${shortTopic}</span>
            ${routeTag}
          </div>
          <p class="labSetting">${lab.setting}</p>
          <h3 class="labTitle" id="${lab.id}-h">${lab.title}</h3>
        </div>
        <p class="question">${lab.question}</p>
        <p class="labWhy">${lab.why}</p>
        ${altitudeBanner}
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
        <div class="safetyBox">
          <h3>Safety protocol</h3>
          ${list(lab.safety)}
        </div>
        <div class="optOutBox">
          <h4>If a student opts out</h4>
          <p>${lab.optOut}</p>
        </div>
        ${sourcesHtml}
      </article>`;
  }).join('');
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
  renderLabs();
  renderAltitude();
});

$('elev-range').addEventListener('input', (e) => {
  setElevation(e.target.value);
});

$('elev-num').addEventListener('input', (e) => {
  const raw = e.target.value.trim();
  if (raw === '') return;
  const v = Number(raw);
  if (!Number.isFinite(v) || v < MIN_ELEVATION_M || v > MAX_ELEVATION_M) return;
  setElevation(v);
});

$('elev-num').addEventListener('blur', () => {
  $('elev-num').value = String(elevationM);
});

$('elev-presets').addEventListener('click', (e) => {
  const b = e.target.closest('[data-elev-preset]');
  if (!b) return;
  setElevation(b.dataset.elevPreset);
});

initThemeToggle();
renderTrips();
renderTiers();
renderLabs();
renderAltitude();
renderOptOutAndPrivacy();
