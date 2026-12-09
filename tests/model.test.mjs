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
import { LABS, TIERS, TRIPS, OPT_OUT_TEMPLATE, PRIVACY_GUIDE } from '../web/labs.js';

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

test('All 6 labs preserve 3 equipment tiers and opt-out path', () => {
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

  for (const trip of TRIPS) {
    for (const id of trip.labs) {
      assert.ok(LABS.some((l) => l.id === id), `Unknown trip lab ${id}`);
    }
  }
});

test('Published web tree passes hygiene and copy invariants', () => {
  const webDir = path.join(ROOT, 'web');
  const files = fs.readdirSync(webDir);
  for (const file of files) {
    assert.ok(!file.toLowerCase().endsWith('.pdf'), `Unexpected PDF in web/: ${file}`);
    const content = fs.readFileSync(path.join(webDir, file), 'utf8');
    assert.ok(!/(Tangier|Atlas|Malaga|\[VERIFY\])/i.test(content), `Banned term in ${file}`);
    assert.ok(!/the portfolio/i.test(content), `Found "the portfolio" in ${file}`);
  }

  const html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
  assert.ok(!html.includes('rw-portfolio-bar'));
  assert.ok(html.includes('my portfolio'));
  const htmlBodyText = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
  assert.ok(!htmlBodyText.includes('!'), 'Found exclamation mark in HTML prose');

  const labsJs = fs.readFileSync(path.join(webDir, 'labs.js'), 'utf8');
  assert.ok(!labsJs.includes('!'), 'Found exclamation mark in labs.js');
});
