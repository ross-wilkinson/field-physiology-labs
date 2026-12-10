import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  pressureMmHg,
  inspiredO2MmHg,
  seaLevelSharePct,
  effectiveO2Pct,
  elevationMetrics,
} from '../web/model.js';
import { LABS, TIERS, OPT_OUT_TEMPLATE, PRIVACY_GUIDE } from '../web/labs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('ISA barometric pressure and inspired PO2 physics', () => {
  assert.equal(pressureMmHg(0), 760);
  assert.ok(Math.abs(inspiredO2MmHg(0) - 0.2093 * (760 - 47)) < 1e-6);

  const pb2000 = pressureMmHg(2000);
  assert.ok(Math.abs(pb2000 - 596.35) < 0.2, `Expected ~596.35 mmHg, got ${pb2000}`);

  const pio2_2000 = inspiredO2MmHg(2000);
  assert.ok(Math.abs(pio2_2000 - 114.98) < 0.2, `Expected ~115.0 mmHg, got ${pio2_2000}`);

  const share0 = seaLevelSharePct(0);
  assert.equal(Math.round(share0), 100);
  const share2000 = seaLevelSharePct(2000);
  assert.equal(Math.round(share2000), 77);

  const eff0 = effectiveO2Pct(0);
  assert.ok(Math.abs(eff0 - 20.93) < 0.01);
  const eff2000 = effectiveO2Pct(2000);
  assert.ok(Math.abs(eff2000 - 16.1) < 0.1);

  const m = elevationMetrics(2500);
  assert.equal(m.elevationM, 2500);
  assert.ok(Math.abs(m.inspiredO2MmHg - 107.46) < 0.2);
});

test('All 6 labs preserve 3 equipment tiers, opt-out path, and updated physiology', () => {
  assert.equal(LABS.length, 6);
  assert.equal(TIERS.length, 3);
  assert.equal(OPT_OUT_TEMPLATE.length, 5);
  assert.equal(PRIVACY_GUIDE.length, 3);

  const tierIds = TIERS.map((t) => t.id);
  for (const lab of LABS) {
    assert.ok(lab.id && lab.title && lab.question && lab.why);
    assert.ok(Array.isArray(lab.measure) && lab.measure.length > 0);
    assert.ok(Array.isArray(lab.safety) && lab.safety.length > 0);
    assert.ok(typeof lab.optOut === 'string' && lab.optOut.trim().length > 10);
    for (const tid of tierIds) {
      assert.ok(Array.isArray(lab.kit[tid]) && lab.kit[tid].length > 0, `Missing kit ${tid} for ${lab.id}`);
    }
  }

  const lab2 = LABS.find((l) => l.id === 'terrain');
  assert.ok(/CO2/i.test(lab2.why), 'Lab 2 must explain oxidized mass loss via exhaled CO2');

  const lab3 = LABS.find((l) => l.id === 'snorkel');
  assert.ok(/dry/i.test(lab3.why) && /trigeminal/i.test(lab3.why), 'Lab 3 must include paired dry vs. cold-water dive reflex');
  assert.ok(/onboard memory/i.test(lab3.wearableLesson), 'Lab 3 must state chest straps with onboard memory record underwater');

  const lab5 = LABS.find((l) => l.id === 'altitude');
  assert.ok(lab5.calculator === 'altitude', 'Lab 5 must own the altitude calculator');
  assert.ok(/20\.93%/.test(lab5.why), 'Lab 5 must clarify air remains 20.93% O2');
});

test('Published web tree passes hygiene and copy invariants', () => {
  const webDir = path.join(ROOT, 'web');
  const files = fs.readdirSync(webDir);
  const banned = /(Tangier|Atlas|Malaga|\[VERIFY\]|the portfolio|Earlier trips|Spain and Morocco|This Year's Trip|This year’s trip)/i;

  for (const file of files) {
    assert.ok(!file.toLowerCase().endsWith('.pdf'), `Unexpected PDF in web/: ${file}`);
    const content = fs.readFileSync(path.join(webDir, file), 'utf8');
    assert.ok(!banned.test(content), `Banned or removed phrase in ${file}`);
  }

  const html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
  assert.ok(!html.includes('rw-portfolio-bar'));
  assert.ok(html.includes('my portfolio'));
  assert.ok(html.includes('role="tablist"'), 'Missing tabbed lab list in index.html');
  assert.ok(html.includes('id="kpi-pio2-btn"'), 'Missing clickable PO2 KPI button in index.html');
  assert.ok(html.includes('class="navRight"'), 'Missing .navRight wrapper in index.html');
  assert.ok(html.includes('M6 17h4.5l2.5-6 4 11 3-7 2 2H26'), 'Canonical Portfolio squircle SVG missing');
  const htmlBodyText = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
  assert.ok(!htmlBodyText.includes('!'), 'Found exclamation mark in HTML prose');

  const appJs = fs.readFileSync(path.join(webDir, 'app.js'), 'utf8');
  assert.ok(appJs.includes('role="tabpanel"'), 'Missing tabpanel markup in app.js');
  assert.ok(appJs.includes('ArrowRight') && appJs.includes('ArrowLeft'), 'Missing keyboard arrow navigation');
  assert.ok(appJs.includes('Live Calc'), 'Missing Live Calc badge on Lab 5 tab');
  assert.ok(appJs.includes('kpi-pio2-btn'), 'Missing PO2 KPI click wiring in app.js');

  const stylesCss = fs.readFileSync(path.join(webDir, 'styles.css'), 'utf8');
  assert.ok(stylesCss.includes('scroll-margin-top: 72px'), 'Missing sticky-nav scroll-margin-top offset');

  const labsJs = fs.readFileSync(path.join(webDir, 'labs.js'), 'utf8');
  assert.ok(!labsJs.includes('!'), 'Found exclamation mark in labs.js');
});
