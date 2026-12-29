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
import { DEFAULT_HOURS, GEAR, LABS, TIERS, costPerStudent, OPT_OUT_TEMPLATE, PRIVACY_GUIDE } from '../web/labs.js';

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

test('Safety and science corrections stay in place', () => {
  const byId = Object.fromEntries(LABS.map((l) => [l.id, l]));
  const all = JSON.stringify(LABS) + JSON.stringify(TIERS);
  assert.ok(!/Garmin/i.test(all), 'Polar H10 is the only named strap');
  assert.ok(!/prior cohort/i.test(all), 'Alternatives must not reuse earlier students’ data');
  assert.ok(/unless a clinician has cleared/i.test(byId.heat.safety.join(' ')), 'Heat lab must exclude high-risk students');
  assert.ok(/Two classmates supervise every hold/i.test(byId.snorkel.safety.join(' ')), 'Breath-holds need two supervisors');
  assert.ok(/lifeguard on duty/i.test(byId.snorkel.safety.join(' ')), 'In-water holds need a lifeguard');
  assert.ok(/either heart rate once per second or R-R intervals in milliseconds/i.test(byId.snorkel.wearableLesson), 'H10 memory holds 1 Hz heart rate or R-R intervals');
  assert.ok(/ride to the meeting points/i.test(byId.terrain.optOut), 'Walking lab needs a non-walking path');
  for (const id of ['snorkel', 'karting', 'archery']) {
    assert.ok(byId[id].limits?.phone, `State the basic-kit limit for ${id}`);
  }
  for (const lab of LABS) assert.ok(lab.sources?.length > 0, `Missing source for ${lab.id}`);
});

test('Every session plan adds up, and only useful 3-hour versions exist', () => {
  for (const lab of LABS) {
    for (const h of [1, 2, 3]) {
      const s = lab.sessions[h];
      if (s === null) {
        assert.ok(lab.noThree, `${lab.id} must explain why it has no ${h}-hour version`);
        continue;
      }
      assert.ok(s.note && s.steps.length > 2, `${lab.id} ${h} h needs a note and steps`);
      assert.equal(s.steps.reduce((sum, [min]) => sum + min, 0), h * 60, `${lab.id} ${h} h must total ${h * 60} min`);
    }
    assert.ok(lab.sessions[DEFAULT_HOURS], `${lab.id} needs the default length`);
  }
});

test('Each lab is priced from its own equipment', () => {
  assert.deepEqual(TIERS.map((t) => t.label), ['Basic kit', 'Wearables', 'Premium kit']);
  const prices = (labs) => TIERS.map((t) => costPerStudent(labs, t.id));
  const byId = Object.fromEntries(LABS.map((l) => [l.id, prices([l])]));
  assert.deepEqual(byId, {
    heat: [8, 113, 123],
    terrain: [0, 105, 150],
    snorkel: [3, 108, 119],
    karting: [0, 105, 105],
    altitude: [8, 113, 113],
    archery: [0, 105, 105],
  });
  assert.deepEqual(prices(LABS), [18, 123, 181], 'Shared gear is counted once across all six labs');
  assert.deepEqual(LABS.filter((l) => l.ownDevice).map((l) => l.id), ['heat', 'terrain', 'altitude'], 'Labs that need single heartbeats or a steady sensor keep the Polar H10');
  for (const lab of LABS) for (const id of [...lab.buy.basic, ...lab.buy.lab]) assert.ok(GEAR[id], `Unknown gear ${id}`);
  assert.ok(LABS.find((l) => l.id === 'altitude').kit.phone.some((k) => /oximeter/i.test(k)), 'Altitude needs an oximeter in every kit');
});

test('Published web tree passes hygiene and copy invariants', () => {
  const webDir = path.join(ROOT, 'web');
  const banned = /(Tangier|Atlas|Malaga|\[VERIFY\]|the portfolio|Earlier trips|Spain and Morocco|This Year's Trip|This year’s trip)/i;
  const files = fs.readdirSync(webDir, { recursive: true }).map(String);
  for (const file of files) {
    assert.ok(!file.toLowerCase().endsWith('.pdf'), `Unexpected PDF in web/: ${file}`);
    if (!/\.(html|css|js)$/.test(file)) continue;
    assert.ok(!banned.test(fs.readFileSync(path.join(webDir, file), 'utf8')), `Banned or removed phrase in ${file}`);
  }

  const html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
  const all = LABS.flatMap((l) => TIERS.map((t) => costPerStudent([l], t.id)));
  assert.ok(html.includes(`$${Math.min(...all)} to $${Math.max(...all)} per student<`), 'Home page cost range must match the kits');
  assert.ok(html.includes('my portfolio'));
  assert.ok(html.includes('M6 17h4.5l2.5-6 4 11 3-7 2 2H26'), 'Canonical Portfolio squircle SVG missing');
  assert.ok(html.includes('name="description"') && html.includes('og:image'), 'Link preview metadata missing');
  for (const lab of LABS) {
    assert.ok(html.includes(`href="#${lab.id}"`) && html.includes(`id="row-${lab.id}"`), `Home page must link to ${lab.id}`);
  }
  const bodyText = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
  assert.ok(!bodyText.includes('!'), 'Found exclamation mark in HTML prose');
  assert.ok(!/\[[A-Z][A-Z ,]+\]/.test(bodyText), 'Found an unfilled placeholder');
  for (const m of html.matchAll(/(?:src|href)="([\w/.-]+\.(?:js|css|jpg|png|woff2))"/g)) {
    assert.ok(fs.existsSync(path.join(webDir, m[1])), `Missing file ${m[1]}`);
  }

  const labsJs = fs.readFileSync(path.join(webDir, 'labs.js'), 'utf8');
  assert.ok(!labsJs.includes('!'), 'Found exclamation mark in labs.js');
});
