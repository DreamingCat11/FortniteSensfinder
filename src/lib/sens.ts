export type Device = 'mouse' | 'pad';
export type SensKey = 'x' | 'y' | 'ads' | 'scope';
export type SensValues = { x: number; y: number; ads: number; scope: number };
export type Baseline = { device: Device; values: Partial<SensValues> };

export type ExerciseId =
  | 'tracking'
  | 'flicks'
  | 'precision'
  | 'strafe'
  | 'scope'
  | 'verticals'
  | 'micro'
  | 'switch';

export type ExerciseKind = 'track' | 'flick';

/** Target motion of a tracking exercise. */
export type TrackPattern = 'wander' | 'focus' | 'bounce' | 'drift' | 'micro';

export type ExerciseConfig = {
  id: ExerciseId;
  tag: string;
  eyebrow: string;
  title: string;
  short: string;
  lead: string;
  body: string;
  goal: string;
  sensKey: string;
  /** The one sens value that drives the field for this exercise. */
  key: SensKey;
  kind: ExerciseKind;
  pattern?: TrackPattern;
  /** Target radius as a share of the shorter field side. */
  radius: number;
  /** Score factor keeps the eight exercises comparable. */
  factor: number;
  duration: number | null;
  targets: number | null;
  tips: [string, string];
};

type ExerciseSeed = Omit<ExerciseConfig, 'eyebrow'>;

const SEEDS: ExerciseSeed[] = [
  {
    id: 'tracking',
    tag: 'Basissens',
    title: 'Tracking',
    short: 'Tracking',
    lead: 'Halte das Fadenkreuz auf dem Ziel.',
    body: 'Das Ziel gleitet 16 Sekunden über das Feld. Das Feld dreht mit deiner Sens: Zieh die Maus mit, damit das Fadenkreuz drauf bleibt. Wir messen Zeit im Ziel, Abweichung und ob du voraus- oder hinterherziehst.',
    goal: 'Mindestens 75 % der Zeit auf dem Ziel.',
    sensKey: 'X-Achse',
    key: 'x',
    kind: 'track',
    pattern: 'wander',
    radius: 0.058,
    factor: 1.1,
    duration: 16,
    targets: null,
    tips: [
      'Arbeite mit kleinen Ausgleichsbewegungen statt großen Schwüngen.',
      'Tempo ist hier egal. Es zählt nur, wie lange du drauf bleibst.',
    ],
  },
  {
    id: 'flicks',
    tag: 'Reaktion',
    title: 'Flicks',
    short: 'Flicks',
    lead: 'Triff 12 Ziele so schnell du kannst.',
    body: 'Die Ziele erscheinen zufällig über das Feld verteilt. Klicke sie weg. Wir messen Trefferquote, Reaktionszeit, Überziehen und die Länge deines Mauswegs.',
    goal: '12 Treffer, im Schnitt unter 800 ms.',
    sensKey: 'X-Achse',
    key: 'x',
    kind: 'flick',
    radius: 0.05,
    factor: 1,
    duration: null,
    targets: 12,
    tips: [
      'Zieh das Fadenkreuz in einer flüssigen Linie zum Ziel.',
      'Fehlklicks zählen mit. Lieber genau als hektisch.',
    ],
  },
  {
    id: 'precision',
    tag: 'Feinzielen',
    title: 'Feinzielen',
    short: 'Feinzielen',
    lead: 'Kleines Ziel, ruhige Hand.',
    body: 'Ein kleiner Punkt bewegt sich langsam. Halte das Fadenkreuz 13 Sekunden drauf. Daraus schätzt der Finder deine Zielen-Sens.',
    goal: 'Mindestens 65 % der Zeit auf dem Ziel.',
    sensKey: 'Zielen (ADS)',
    key: 'ads',
    kind: 'track',
    pattern: 'focus',
    radius: 0.03,
    factor: 1.15,
    duration: 13,
    targets: null,
    tips: [
      'Nutze nur das Handgelenk, nicht den ganzen Arm.',
      'Kleine Korrekturen statt großer Bewegungen.',
    ],
  },
  {
    id: 'strafe',
    tag: 'Bewegung',
    title: 'Strafe-Tracking',
    short: 'Strafe',
    lead: 'Ziel läuft links-rechts. Bleib dran.',
    body: 'Das Ziel läuft schnell wie ein Gegner im Strafe-Kampf hin und her. Halte 14 Sekunden drauf. Wir prüfen, ob deine Sens mithält oder ob du hinterherziehst.',
    goal: 'Mindestens 65 % der Zeit auf dem Ziel.',
    sensKey: 'X-Achse',
    key: 'x',
    kind: 'track',
    pattern: 'bounce',
    radius: 0.052,
    factor: 1.15,
    duration: 14,
    targets: null,
    tips: [
      'Lass die Maus mitlaufen, statt ruckartig nachzuziehen.',
      'Bei jedem Richtungswechsel brauchst du einen kleinen Gegenimpuls.',
    ],
  },
  {
    id: 'scope',
    tag: 'Distanz',
    title: 'Fernrohr',
    short: 'Fernrohr',
    lead: 'Winziges Ziel auf Distanz.',
    body: 'Das Ziel ist sehr klein und driftet langsam. Halte 11 Sekunden drauf. Daraus schätzt der Finder deine Zielfernrohr-Sens.',
    goal: 'Mindestens 50 % der Zeit auf dem Ziel.',
    sensKey: 'Zielfernrohr',
    key: 'scope',
    kind: 'track',
    pattern: 'drift',
    radius: 0.018,
    factor: 1.2,
    duration: 11,
    targets: null,
    tips: [
      'Atme ruhig und arbeite mit minimalen Bewegungen.',
      'Beim Sniper gilt meistens: weniger Sens ist mehr.',
    ],
  },
  {
    id: 'verticals',
    tag: 'Vertikale',
    title: 'Vertikale Flicks',
    short: 'Vertikal',
    lead: 'Ziele springen hoch und runter.',
    body: 'Die Ziele erscheinen abwechselnd oben und unten. Klicke 10 Stück weg. Das prüft deine Y-Achse: zu viel Sens heißt hier schnell überzogen.',
    goal: '10 Treffer, im Schnitt unter 800 ms.',
    sensKey: 'Y-Achse',
    key: 'y',
    kind: 'flick',
    radius: 0.045,
    factor: 1,
    duration: null,
    targets: 10,
    tips: [
      'Zieh senkrecht, ohne seitliches Nachwackeln.',
      'Triffst du oben drüber? Dann ist Y zu hoch.',
    ],
  },
  {
    id: 'micro',
    tag: 'Mikro',
    title: 'Mikro-Tracking',
    short: 'Mikro',
    lead: 'Winzige Korrekturen, ruhige Hand.',
    body: 'Ein sehr kleines Ziel zittert leicht. Halte 10 Sekunden drauf. Das zeigt, ob deine Zielen-Sens fein genug ist oder ob du ständig überkorrigierst.',
    goal: 'Mindestens 55 % der Zeit auf dem Ziel.',
    sensKey: 'Zielen (ADS)',
    key: 'ads',
    kind: 'track',
    pattern: 'micro',
    radius: 0.02,
    factor: 1.22,
    duration: 10,
    targets: null,
    tips: [
      'Nur das Handgelenk bewegen, die Maus locker halten.',
      'Überkorrigierst du? Dann ist die Sens etwas zu hoch.',
    ],
  },
  {
    id: 'switch',
    tag: 'Zielwechsel',
    title: 'Zielwechsel',
    short: 'Wechsel',
    lead: 'Links, rechts, links – schnell umschalten.',
    body: 'Die Ziele springen zwischen links und rechts. Klicke 12 Stück weg, ohne am Ziel vorbeizuziehen. Das prüft schnelle Richtungswechsel auf der X-Achse.',
    goal: '12 Treffer, im Schnitt unter 800 ms.',
    sensKey: 'X-Achse',
    key: 'x',
    kind: 'flick',
    radius: 0.04,
    factor: 1,
    duration: null,
    targets: 12,
    tips: [
      'Schalte mit einer klaren Bewegung, nicht mit vielen kleinen.',
      'Bleib nach dem Treffer kurz ruhig, dann kommt das nächste Ziel.',
    ],
  },
];

export const EXERCISES: ExerciseConfig[] = SEEDS.map(({ tag, ...rest }, index) => ({
  ...rest,
  tag,
  eyebrow: `Übung ${index + 1} von ${SEEDS.length} · ${tag}`,
}));

export const exerciseById = (id: ExerciseId) =>
  EXERCISES.find((exercise) => exercise.id === id);

/** Rough length of one round in seconds, countdown and screens included. */
export const ROUND_SECONDS = Math.round(
  EXERCISES.reduce(
    (sum, exercise) =>
      sum + (exercise.duration ?? (exercise.targets ?? 12) * 1.2) + 3.5 + 3,
    0,
  ),
);
export const ROUND_MINUTES = Math.max(1, Math.round(ROUND_SECONDS / 60));

/* ---------- Sens grid ---------- */

/** Fortnite limits: 1.0–100.0 %, all four values in 0.1 steps. */
export const SENS_MIN = 1;
export const SENS_MAX = 100;
export const SENS_KEYS: SensKey[] = ['x', 'y', 'ads', 'scope'];

export const SENS_META: Record<
  SensKey,
  { label: string; short: string; reason: string }
> = {
  x: {
    label: 'Empfindlichkeit X-Achse',
    short: 'X-Achse',
    reason: 'Tracking, Flicks & Zielwechsel',
  },
  y: {
    label: 'Empfindlichkeit Y-Achse',
    short: 'Y-Achse',
    reason: 'vertikale Flicks',
  },
  ads: {
    label: 'Empfindlichkeit (Zielen)',
    short: 'Zielen',
    reason: 'Feinzielen & Mikro-Tracking',
  },
  scope: {
    label: 'Empfindlichkeit (Zielfernrohr)',
    short: 'Zielfernrohr',
    reason: 'Fernrohr auf Distanz',
  },
};

export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export const clamp01 = (v: number) => clamp(v, 0, 1);

export const round1 = (v: number) => Math.round(v * 10) / 10;

export const snapSens = (_key: SensKey, value: number): number =>
  Math.round(clamp(value, SENS_MIN, SENS_MAX) * 10) / 10;

const decimal = (v: number) => v.toFixed(1).replace('.', ',');

const formatAim = (v: number) => `${decimal(v)} %`;

export const formatSens = (key: SensKey, v: number) => {
  // Fortnite shows the upper limit without a decimal for X/Y.
  if ((key === 'x' || key === 'y') && Math.abs(v - SENS_MAX) < 0.05) return '100 %';
  return formatAim(v);
};

export const formatRange = (key: SensKey, low: number, high: number) => {
  const lowText =
    (key === 'x' || key === 'y') && Math.abs(low - SENS_MAX) < 0.05
      ? '100'
      : decimal(low);
  return `${lowText}–${formatSens(key, high)}`;
};

export const formatDelta = (_key: SensKey, delta: number) => {
  const rounded = round1(delta);
  if (Math.abs(rounded) < 0.05) return '0,0 %';
  return `${rounded > 0 ? '+' : '−'}${decimal(Math.abs(rounded))} %`;
};

export const verdictFor = (score: number) =>
  score >= 0.78 ? 'Stark' : score >= 0.6 ? 'Solide' : 'Ausbaufähig';

/* ---------- Field simulation ---------- */

/**
 * Values at which the field turns 1:1 with the mouse. These are also the
 * starting point when the player enters no sens at all.
 */
export const SEED_SENS: Record<Device, SensValues> = {
  mouse: { x: 8, y: 8, ads: 45, scope: 45 },
  pad: { x: 38, y: 38, ads: 12, scope: 12 },
};

/** How far the field moves per mouse pixel (or stick push) at a given value. */
export function sensGain(device: Device, key: SensKey, value: number): number {
  return clamp(value / SEED_SENS[device][key], 0.1, 6);
}

export function resolveSens(baseline: Baseline | null): {
  device: Device;
  values: SensValues;
  seeded: boolean;
} {
  const device = baseline?.device ?? 'mouse';
  const values: SensValues = { ...SEED_SENS[device] };
  let seeded = true;
  for (const key of SENS_KEYS) {
    const value = baseline?.values[key];
    if (value === undefined) continue;
    values[key] = snapSens(key, value);
    seeded = false;
  }
  return { device, values, seeded };
}

/* ---------- Results ---------- */

export type FlickMetrics = {
  hits: number;
  shots: number;
  total: number;
  avgMs: number;
  vScore: number;
  hScore: number;
  /** Hits divided by all clicks. */
  accuracy: number;
  /** Share of clicks that passed the target. */
  overshootRate: number;
  bestMs: number;
};

export type TrackMetrics = {
  accuracy: number;
  /** Mean distance to the target in target radii. */
  meanError: number;
  /** Share of the run spent on the target. */
  ratio: number;
};

export type ExerciseResult = {
  id: ExerciseId;
  score: number;
  statLabel: string;
  statValue: string;
  verdict: string;
  /**
   * How the sens felt during the run:
   * +1 = far too fast (overshooting), 0 = fits, −1 = far too slow.
   */
  feel?: number;
  flicks?: FlickMetrics;
  track?: TrackMetrics;
};

export type FeelBand =
  | 'fast'
  | 'slightly-fast'
  | 'good'
  | 'slightly-slow'
  | 'slow'
  | 'unknown';

export const FEEL_DEADZONE = 0.14;

export function feelBand(feel: number | null): FeelBand {
  if (feel === null || !Number.isFinite(feel)) return 'unknown';
  if (feel > 0.45) return 'fast';
  if (feel > FEEL_DEADZONE) return 'slightly-fast';
  if (feel < -0.45) return 'slow';
  if (feel < -FEEL_DEADZONE) return 'slightly-slow';
  return 'good';
}

export const FEEL_TEXT: Record<FeelBand, string> = {
  fast: 'zu schnell',
  'slightly-fast': 'etwas schnell',
  good: 'passt',
  'slightly-slow': 'etwas langsam',
  slow: 'zu langsam',
  unknown: '–',
};

export type ReportRow = {
  key: SensKey;
  label: string;
  value: number;
  /** Value that the exercises of this round actually used. */
  applied: number;
  low: number;
  high: number;
  delta: number | null;
  reason: string;
  feel: number | null;
  feelBand: FeelBand;
};

export type Diagnostic = {
  id: ExerciseId;
  label: string;
  detail: string;
  score: number;
};

export type RadarPoint = { label: string; value: number };

export type CalibrationInfo = {
  changed: SensKey[];
  measured: SensKey[];
  seeded: boolean;
};

export type SensReport = SensValues & {
  profile: string;
  profileText: string;
  radar: RadarPoint[];
  fineTune: string[];
  rows: ReportRow[];
  diagnostics: Diagnostic[];
  confidence: number;
  confidenceLabel: string;
  device: Device | null;
  calibration: CalibrationInfo;
};

export type RoundEntry = {
  round: number;
  /** Sens that were recommended at the end of this round. */
  values: SensValues;
  /** Mean score of the round, 0–1. */
  mean: number;
  /** Weakest exercise score of the round, 0–1. */
  weakest: number;
  perfect: boolean;
  date: number;
};

export type RoundQuality = { mean: number; weakest: number; perfect: boolean };

/** A round counts as almost perfect from this average and weakest score. */
export const PERFECT_MEAN = 0.85;
export const PERFECT_WEAKEST = 0.7;
/** Two clean rounds in a row end the repeat loop. */
export const PERFECT_STREAK = 2;

export function roundQuality(results: ExerciseResult[]): RoundQuality {
  const scores = results.map((result) => clamp01(result.score));
  if (scores.length === 0) return { mean: 0, weakest: 0, perfect: false };
  const mean = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  const weakest = Math.min(...scores);
  // Compare the same whole percentages that the screen shows.
  const meanPercent = Math.round(mean * 100);
  const weakestPercent = Math.round(weakest * 100);
  return {
    mean: meanPercent / 100,
    weakest: weakestPercent / 100,
    perfect:
      scores.length === EXERCISES.length &&
      meanPercent >= Math.round(PERFECT_MEAN * 100) &&
      weakestPercent >= Math.round(PERFECT_WEAKEST * 100),
  };
}

export function perfectStreak(history: RoundEntry[]): number {
  let streak = 0;
  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (!history[index].perfect) break;
    streak += 1;
  }
  return streak;
}

export function sensValuesFromReport(report: SensReport): SensValues {
  return { x: report.x, y: report.y, ads: report.ads, scope: report.scope };
}

const storedNumber = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0;

/** Reads the saved round list. Broken entries are dropped, not fatal. */
export function parseRoundHistory(raw: unknown): RoundEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: RoundEntry[] = [];

  for (const item of raw.slice(-20)) {
    if (!item || typeof item !== 'object') continue;
    const data = item as Record<string, unknown>;
    const rawValues = data.values;
    if (!rawValues || typeof rawValues !== 'object') continue;

    const values: Partial<SensValues> = {};
    for (const key of SENS_KEYS) {
      const value = (rawValues as Record<string, unknown>)[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        values[key] = snapSens(key, value);
      }
    }
    if (SENS_KEYS.some((key) => values[key] === undefined)) continue;

    const rawRound = storedNumber(data.round);
    entries.push({
      round: rawRound >= 1 ? Math.round(rawRound) : entries.length + 1,
      values: values as SensValues,
      mean: clamp01(storedNumber(data.mean)),
      weakest: clamp01(storedNumber(data.weakest)),
      perfect: data.perfect === true,
      date: storedNumber(data.date),
    });
  }

  return entries;
}

const PROFILES: Record<ExerciseId | 'allround', { name: string; text: string }> = {
  tracking: {
    name: 'Ruhiger Tracker',
    text: 'Du hältst Ziele stabil. Deine X-Achse darf etwas höher liegen, weil du feine Korrekturen gut kontrollierst.',
  },
  flicks: {
    name: 'Schneller Flicker',
    text: 'Du triffst große Bewegungen schnell. Halte die X-Achse bewusst niedrig, damit du nicht überziehst.',
  },
  precision: {
    name: 'Feinziel-Profi',
    text: 'Dein Zielen ist präzise. Du kannst mit einer höheren Zielen-Sens arbeiten, ohne viel zu verreißen.',
  },
  strafe: {
    name: 'Bewegungsjäger',
    text: 'Du bleibst an bewegten Zielen dran. Deine X-Achse passt zu schnellen Richtungswechseln.',
  },
  scope: {
    name: 'Sniper-Spezialist',
    text: 'Kleine Ziele hältst du ruhig. Deine Fernrohr-Sens darf über dem Durchschnitt liegen.',
  },
  verticals: {
    name: 'Sprungkontrolle',
    text: 'Du kontrollierst die Vertikale. Deine Y-Achse bleibt nah an der X-Achse, ohne Überziehen nach oben.',
  },
  micro: {
    name: 'Mikro-Kontrolle',
    text: 'Du arbeitest mit sehr kleinen Bewegungen. Deine Zielen-Sens kann fein bleiben.',
  },
  switch: {
    name: 'Umschalter',
    text: 'Du wechselst Ziele schnell. Achte darauf, dass die X-Achse beim Umschalten nicht übers Ziel springt.',
  },
  allround: {
    name: 'Allrounder',
    text: 'Dein Aim ist ausgezeichnet ausgeglichen. Die Werte unten sind ein sauberer Startpunkt für alle Bereiche.',
  },
};

const DEVICE_TIPS: Record<Device, string> = {
  mouse:
    'Maus: DPI und Windows-Zeiger nicht verändern, während du testest – sonst verschiebt sich das Gefühl.',
  pad:
    'Controller: Deadzone und Stick-Kurve unverändert lassen, während du testest – sonst verschiebt sich das Gefühl.',
};

export function parseBaseline(raw: unknown): Baseline | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if (data.device !== 'mouse' && data.device !== 'pad') return null;

  const values: Partial<SensValues> = {};
  if (data.values && typeof data.values === 'object') {
    const rawValues = data.values as Record<string, unknown>;
    for (const key of SENS_KEYS) {
      const value = rawValues[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        values[key] = snapSens(key, value);
      }
    }
  }

  return { device: data.device, values };
}

const percentText = (value: number) => `${Math.round(clamp01(value) * 100)} %`;

/**
 * How far one round moves a value. The absolute part keeps small values
 * moving, the relative part catches values that are far off.
 */
const STEP: Record<SensKey, { abs: number; rel: number }> = {
  x: { abs: 0.8, rel: 0.06 },
  y: { abs: 0.8, rel: 0.06 },
  ads: { abs: 1.2, rel: 0.03 },
  scope: { abs: 1.2, rel: 0.03 },
};

export function buildReport(
  results: ExerciseResult[],
  baseline?: Baseline | null,
): SensReport {
  const { device, values: applied, seeded } = resolveSens(baseline ?? null);
  const byId = new Map(results.map((result) => [result.id, result]));

  /* Feel per key: which way the sens should move. */
  const feelSum: Record<SensKey, number> = { x: 0, y: 0, ads: 0, scope: 0 };
  const feelWeight: Record<SensKey, number> = { x: 0, y: 0, ads: 0, scope: 0 };

  const keyScoreSum: Record<SensKey, number> = { x: 0, y: 0, ads: 0, scope: 0 };
  const keyScoreCount: Record<SensKey, number> = { x: 0, y: 0, ads: 0, scope: 0 };

  for (const result of results) {
    const config = exerciseById(result.id);
    if (!config) continue;
    keyScoreSum[config.key] += clamp01(result.score);
    keyScoreCount[config.key] += 1;

    if (typeof result.feel !== 'number' || !Number.isFinite(result.feel)) continue;
    feelSum[config.key] += clamp(result.feel, -1, 1);
    feelWeight[config.key] += 1;
  }

  const feelOf = (key: SensKey) =>
    feelWeight[key] > 0 ? feelSum[key] / feelWeight[key] : null;
  const scoreOf = (key: SensKey) =>
    keyScoreCount[key] > 0 ? keyScoreSum[key] / keyScoreCount[key] : 0;

  const values: SensValues = { ...applied };
  const changed: SensKey[] = [];
  const measured: SensKey[] = SENS_KEYS.filter((key) => feelWeight[key] > 0);

  for (const key of SENS_KEYS) {
    const feel = feelOf(key);
    if (feel === null || Math.abs(feel) <= FEEL_DEADZONE) continue;
    // A high score means the value already fits, even with a small signal.
    if (scoreOf(key) >= 0.85 && Math.abs(feel) <= 0.5) continue;

    // Strong signal, bigger step. The sign flips: too fast means lower value.
    const strength = clamp(Math.abs(feel) * 1.6, 0.4, 1);
    const step = Math.max(STEP[key].abs, applied[key] * STEP[key].rel) * strength;
    const next = snapSens(key, applied[key] - Math.sign(feel) * step);
    if (next === applied[key]) continue;
    values[key] = next;
    changed.push(key);
  }

  /* Scores, profile and confidence. */
  const scores = results.map((result) => ({
    id: result.id,
    value: clamp01(result.score),
  }));

  const best = [...scores].sort((a, b) => b.value - a.value)[0];
  const worst = [...scores].sort((a, b) => a.value - b.value)[0];
  const balanced = !best || !worst || best.value - worst.value <= 0.1;
  const profile = PROFILES[balanced ? 'allround' : best.id];

  const mean =
    scores.length > 0
      ? scores.reduce((sum, entry) => sum + entry.value, 0) / scores.length
      : 0;
  const spread =
    scores.length > 0
      ? Math.sqrt(
          scores.reduce((sum, entry) => sum + (entry.value - mean) ** 2, 0) /
            scores.length,
        )
      : 0;

  const coverage = results.length / EXERCISES.length;
  const agreement = 1 - clamp01(spread / 0.5);

  const flickEntries = results.filter((entry) => entry.flicks);
  const trackEntries = results.filter((entry) => entry.track);
  const flickEvidence =
    flickEntries.length > 0
      ? flickEntries.reduce(
          (sum, entry) =>
            sum +
            clamp01(entry.flicks?.accuracy ?? 0) *
              clamp01((entry.flicks?.shots ?? 0) / 8),
          0,
        ) / flickEntries.length
      : 0;
  const trackEvidence =
    trackEntries.length > 0
      ? trackEntries.reduce(
          (sum, entry) => sum + clamp01(entry.track?.accuracy ?? 0),
          0,
        ) / trackEntries.length
      : 0;
  const evidence = 0.55 * flickEvidence + 0.45 * trackEvidence;

  const confidence =
    results.length === 0
      ? 0.35
      : clamp(
          0.38 + 0.16 * coverage + 0.12 * agreement + 0.26 * evidence,
          0.35,
          0.95,
        );

  const confidenceLabel =
    confidence >= 0.82
      ? 'Hohe Messsicherheit'
      : confidence >= 0.66
        ? 'Mittlere Messsicherheit'
        : 'Grobe Messsicherheit';

  const axisTolerance = confidence >= 0.8 ? 1 : 2;
  const aimTolerance = round1(clamp(1.2 + (1 - confidence) * 3, 1, 4));

  const rows: ReportRow[] = SENS_KEYS.map((key) => {
    const value = values[key];
    const tolerance = key === 'x' || key === 'y' ? axisTolerance : aimTolerance;
    const low = snapSens(key, value - tolerance);
    const high = snapSens(key, value + tolerance);
    const rawCurrent = baseline?.values[key];
    const current = rawCurrent === undefined ? undefined : snapSens(key, rawCurrent);
    const delta = current === undefined ? null : round1(value - current);
    const feel = feelOf(key);

    return {
      key,
      label: SENS_META[key].label,
      value,
      applied: applied[key],
      low,
      high,
      delta,
      reason: SENS_META[key].reason,
      feel,
      feelBand: measured.includes(key) ? feelBand(feel) : 'unknown',
    };
  });

  const diagnostics: Diagnostic[] = [];
  for (const exercise of EXERCISES) {
    const result = byId.get(exercise.id);
    if (!result) continue;

    let detail = `${result.statLabel}: ${result.statValue}`;
    if (result.flicks) {
      detail = `${result.flicks.hits}/${result.flicks.total} Treffer · Ø ${result.flicks.avgMs} ms · Best ${result.flicks.bestMs} ms · Quote ${percentText(result.flicks.accuracy)}`;
    } else if (result.track) {
      detail = `${result.statValue} im Ziel · Fehler ${decimal(result.track.meanError)}× Radius`;
    }

    diagnostics.push({
      id: exercise.id,
      label: exercise.title,
      detail,
      score: result.score,
    });
  }

  /* Plain-language fine tuning, built from the measured feel. */
  const fineTune: string[] = [];
  const measuredRows = rows.filter((row) => row.feelBand !== 'unknown');
  const movedRows = measuredRows.filter((row) => row.feelBand !== 'good');

  for (const row of movedRows) {
    const name = SENS_META[row.key].short;
    const faster = row.feelBand === 'fast' || row.feelBand === 'slightly-fast';
    fineTune.push(
      `${name}: ${formatSens(row.key, row.applied)} → ${formatSens(row.key, row.value)}. Du hast ${faster ? 'überzogen, der Wert geht runter' : 'das Ziel nicht gehalten, der Wert geht hoch'}.`,
    );
  }

  if (movedRows.length === 0 && measuredRows.length > 0) {
    fineTune.push(
      'Alle getesteten Werte passen zu deinem Aim. Bleib bei ihnen und spiele zwei saubere Runden.',
    );
  }

  for (const row of measuredRows) {
    if (row.feelBand !== 'good') continue;
    fineTune.push(
      `${SENS_META[row.key].short}: bleibt bei ${formatSens(row.key, row.value)}. Dein Aim passt bei diesem Wert.`,
    );
  }

  if (seeded) {
    fineTune.push(
      'Du hast keine Sens eingetragen. Der Finder startet mit üblichen Werten und passt sie an dich an.',
    );
  }

  const flickResults = results.filter((result) => result.flicks);
  const overshoot = flickResults.some(
    (result) => (result.flicks?.overshootRate ?? 0) > 0.3,
  );
  if (overshoot) {
    fineTune.push(
      'Du überziehst bei Flicks: Das ist der stärkste Hinweis auf zu viel X-Sens. Der Finder dreht sie deshalb schrittweise zurück.',
    );
  }

  fineTune.push(
    'Der Finder ändert pro Runde nur so viel wie nötig. Nach zwei gleichen Runden sitzt der Wert.',
  );
  fineTune.push(DEVICE_TIPS[device]);

  const radar: RadarPoint[] = EXERCISES.map((exercise) => ({
    label: exercise.short,
    value: clamp01(byId.get(exercise.id)?.score ?? 0),
  }));

  return {
    ...values,
    profile: profile.name,
    profileText: profile.text,
    radar,
    fineTune: fineTune.slice(0, 10),
    rows,
    diagnostics,
    confidence,
    confidenceLabel,
    device: baseline?.device ?? null,
    calibration: {
      changed,
      measured,
      seeded,
    },
  };
}

export function reportToText(report: SensReport): string {
  const lines = [
    'Meine Fortnite-Sens (Sensfinder):',
    `X-Achse: ${formatSens('x', report.x)}`,
    `Y-Achse: ${formatSens('y', report.y)}`,
    `Zielen: ${formatSens('ads', report.ads)}`,
    `Zielfernrohr: ${formatSens('scope', report.scope)}`,
    `Aim-Profil: ${report.profile}`,
  ];

  const deltas = report.rows
    .filter((row) => row.delta !== null)
    .map((row) => `${SENS_META[row.key].short} ${formatDelta(row.key, row.delta ?? 0)}`);
  if (deltas.length > 0) {
    lines.push(`Änderung zu deiner Sens: ${deltas.join(' · ')}`);
  }

  const bands = report.rows
    .filter((row) => row.feelBand !== 'unknown')
    .map((row) => `${SENS_META[row.key].short} ${FEEL_TEXT[row.feelBand]}`);
  if (bands.length > 0) {
    lines.push(`Aim-Gefühl: ${bands.join(' · ')}`);
  }

  const ranges = report.rows
    .map((row) => `${SENS_META[row.key].short} ${formatRange(row.key, row.low, row.high)}`)
    .join(' · ');
  lines.push(`Testspanne: ${ranges}`);

  return lines.join('\n');
}
