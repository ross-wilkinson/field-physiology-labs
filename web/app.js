import { LABS, OPT_OUT_TEMPLATE, PRIVACY_GUIDE, TIERS, TRIPS } from './labs.js';

const $ = (id) => document.getElementById(id);
const tag = (t) => t.replace(/\[VERIFY([^\]]*)\]/g, '<mark class="verify" title="Needs a source or site check">verify$1</mark>');
const list = (items) => `<ul>${items.map((i) => `<li>${tag(i)}</li>`).join('')}</ul>`;
let tier = 'phone';
let elevationM = 2000;

/**
 * Air pressure from the International Standard Atmosphere (troposphere), and the
 * oxygen pressure of inspired air once it is warmed and wetted in the airway:
 * PIO2 = 0.2093 x (PB - 47 mmHg water vapor at 37 °C).
 */
const pressureMmHg = (h) => 760 * Math.pow(1 - 2.25577e-5 * h, 5.25588);
const inspiredO2MmHg = (h) => 0.2093 * (pressureMmHg(h) - 47);

function altitudeResult() {
  const pio2 = inspiredO2MmHg(elevationM);
  const share = (100 * pio2) / inspiredO2MmHg(0);
  return `Air pressure about <strong>${pressureMmHg(elevationM).toFixed(0)} mmHg</strong>. Oxygen pressure in each
        breath about <strong>${pio2.toFixed(0)} mmHg</strong>, or <strong>${share.toFixed(0)}%</strong> of sea level.`;
}

function altitudeCalculator() {
  return `
      <div class="calc">
        <label for="elev">Your trip&rsquo;s elevation (m)</label>
        <input id="elev" type="number" min="0" max="5000" step="100" value="${elevationM}" />
        <p id="elev-out" aria-live="polite">${altitudeResult()}</p>
        <p class="note">Standard-atmosphere estimate. Weather moves real pressure by a few percent.</p>
      </div>`;
}

function renderTiers() {
  $('tiers').innerHTML = TIERS.map(
    (t) => `<button type="button" role="radio" aria-checked="${t.id === tier}" data-tier="${t.id}">${t.label}</button>`,
  ).join('');
  $('tier-note').textContent = TIERS.find((t) => t.id === tier).note;
}

function renderLabs() {
  const tierLabel = TIERS.find((t) => t.id === tier).label;
  $('labs').innerHTML = LABS.map(
    (lab, i) => `
    <article class="panel lab" id="${lab.id}" aria-labelledby="${lab.id}-h">
      <p class="eyebrow">Lab ${i + 1} &middot; ${tag(lab.setting)}</p>
      <h2 id="${lab.id}-h">${lab.title}</h2>
      <p class="question">${lab.question}</p>
      <p>${tag(lab.why)}</p>${lab.calculator === 'altitude' ? altitudeCalculator() : ''}
      <div class="cols">
        <div><h3>What students measure</h3>${list(lab.measure)}</div>
        <div><h3>Kit: ${tierLabel}</h3>${list(lab.kit[tier])}</div>
      </div>
      <p class="callout"><strong>The wearable lesson.</strong> ${lab.wearableLesson}</p>
      <div class="cols">
        <div><h3>Safety</h3>${list(lab.safety)}</div>
        <div><h3>If a student opts out</h3><p>${lab.optOut}</p></div>
      </div>${lab.sources ? `
      <details class="sources"><summary>Sources</summary><ol>${lab.sources
        .map((s) => `<li>${s.url ? `<a href="${s.url}" rel="noreferrer">${s.label}</a>` : s.label}</li>`)
        .join('')}</ol></details>` : ''}
    </article>`,
  ).join('');
}

$('trips').innerHTML = TRIPS.map((t) => {
  const names = t.labs.map((id) => LABS.find((l) => l.id === id).title.split(':')[0].toLowerCase());
  const rest = LABS.filter((l) => !t.labs.includes(l.id)).map((l) => l.title.split(':')[0].toLowerCase());
  return `<li><strong>${t.year}, ${t.region}:</strong> ${names.join(', ')}.${rest.length ? ` ${rest.join(' and ').replace(/^./, (c) => c.toUpperCase())} wait for a route that has them.` : ''}</li>`;
}).join('');

$('labs').addEventListener('input', (e) => {
  if (e.target.id !== 'elev') return;
  const v = Number(e.target.value);
  if (!Number.isFinite(v) || v < 0 || v > 5000) return;
  elevationM = v;
  $('elev-out').innerHTML = altitudeResult();
});

$('optout').innerHTML = OPT_OUT_TEMPLATE.map((r) => `<li>${r}</li>`).join('');
$('privacy').innerHTML = `
  <thead><tr><th>Rule</th><th>What it covers</th><th>In a teaching lab</th><th>Official source</th></tr></thead>
  <tbody>${PRIVACY_GUIDE.map(
    (p) => `<tr><th scope="row">${p.law}</th><td>${p.covers}</td><td>${p.classroom}</td><td><a href="${p.link.url}" rel="noreferrer">${p.link.label}</a></td></tr>`,
  ).join('')}</tbody>`;

$('tiers').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tier]');
  if (!b) return;
  tier = b.dataset.tier;
  renderTiers();
  renderLabs();
});

renderTiers();
renderLabs();
