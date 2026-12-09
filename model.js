export const SEA_LEVEL_MMHG = 760;
export const WATER_VAPOR_MMHG = 47;
export const FIO2 = 0.2093;
export const MIN_ELEVATION_M = 0;
export const MAX_ELEVATION_M = 5000;

/**
 * Clamp elevation in meters to the valid troposphere calculator range.
 * @param {number} h
 * @returns {number}
 */
export function clampElevation(h) {
  if (!Number.isFinite(h)) return 0;
  return Math.min(MAX_ELEVATION_M, Math.max(MIN_ELEVATION_M, Math.round(h)));
}

/**
 * Air pressure from the International Standard Atmosphere (troposphere):
 * PB(h) = 760 * (1 - 2.25577e-5 * h)^5.25588 mmHg.
 * @param {number} h Elevation in meters.
 * @returns {number}
 */
export function pressureMmHg(h) {
  return SEA_LEVEL_MMHG * Math.pow(1 - 2.25577e-5 * h, 5.25588);
}

/**
 * Inspired oxygen partial pressure after warming and wetting at 37 C:
 * PIO2 = 0.2093 * (PB - 47 mmHg).
 * @param {number} h Elevation in meters.
 * @returns {number}
 */
export function inspiredO2MmHg(h) {
  return FIO2 * (pressureMmHg(h) - WATER_VAPOR_MMHG);
}

/**
 * Inspired oxygen pressure expressed as a percentage of sea-level PIO2.
 * @param {number} h Elevation in meters.
 * @returns {number}
 */
export function seaLevelSharePct(h) {
  return (100 * inspiredO2MmHg(h)) / inspiredO2MmHg(0);
}

/**
 * Sea-level equivalent FiO2 (%) that yields the same inspired PO2 at 760 mmHg.
 * Ambient air remains 20.93% O2 at all elevations; lower PB lowers PIO2 proportionally.
 * @param {number} h Elevation in meters.
 * @returns {number}
 */
export function effectiveO2Pct(h) {
  return (100 * inspiredO2MmHg(h)) / (SEA_LEVEL_MMHG - WATER_VAPOR_MMHG);
}

/**
 * Compute all standard-atmosphere metrics and physiological context for a given elevation.
 * @param {number} h Elevation in meters.
 */
export function elevationMetrics(h) {
  const elevationM = clampElevation(h);
  const pb = pressureMmHg(elevationM);
  const pio2 = inspiredO2MmHg(elevationM);
  const sharePct = seaLevelSharePct(elevationM);
  const effO2 = effectiveO2Pct(elevationM);

  let context;
  if (elevationM < 500) {
    context = 'Sea-level baseline (20.93% ambient O2). Resting SpO2 is typically 97 to 99%, and resting ventilation stays at baseline.';
  } else if (elevationM < 1500) {
    context = 'Low elevation (still 20.93% O2, lower PB). Inspired PO2 drops modestly while resting arterial saturation stays near sea level.';
  } else if (elevationM < 2500) {
    context = 'Moderate altitude (still 20.93% O2, lower PB). Ventilation rises within minutes and maximal aerobic capacity begins to dip.';
  } else if (elevationM < 3500) {
    context = 'High-altitude threshold (still 20.93% O2, lower PB). Resting heart rate and breathing rise measurably; watch for headache or dizziness.';
  } else {
    context = 'High altitude (still 20.93% O2, steep PB drop). Lower inspired PO2 drives pronounced hyperventilation and measurable SpO2 desaturation.';
  }

  return {
    elevationM,
    pressureMmHg: pb,
    inspiredO2MmHg: pio2,
    seaLevelSharePct: sharePct,
    effectiveO2Pct: effO2,
    context,
  };
}
