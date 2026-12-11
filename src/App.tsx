import { useCallback, useEffect, useRef, useState } from 'react';
import { Arena } from './components/Arena';
import { ExerciseDone } from './components/ExerciseDone';
import { ExerciseIntro } from './components/ExerciseIntro';
import { ResultsScreen } from './components/ResultsScreen';
import { SetupScreen } from './components/SetupScreen';
import { StartScreen, type LastRun } from './components/StartScreen';
import { BoltIcon, CrosshairIcon } from './components/icons';
import {
  EXERCISES,
  PERFECT_STREAK,
  ROUND_MINUTES,
  buildReport,
  parseBaseline,
  parseRoundHistory,
  perfectStreak,
  resolveSens,
  roundQuality,
  sensValuesFromReport,
  type Baseline,
  type ExerciseId,
  type ExerciseResult,
  type FlickMetrics,
  type RoundEntry,
  type SensValues,
  type TrackMetrics,
} from './lib/sens';

const STORAGE_KEY = 'sensfinder:last';
const HISTORY_LIMIT = 20;

type Screen = 'start' | 'setup' | 'intro' | 'run' | 'done' | 'results';

const num = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const unit = (value: number) => Math.max(0, Math.min(1, value));

function readLastRun(): LastRun | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;

    const candidate = data as {
      date?: unknown;
      results?: unknown;
      baseline?: unknown;
      round?: unknown;
      history?: unknown;
    };
    if (typeof candidate.date !== 'number' || !Number.isFinite(candidate.date)) return null;
    if (
      !Array.isArray(candidate.results) ||
      candidate.results.length !== EXERCISES.length
    ) {
      return null;
    }

    const ids = new Set<string>(EXERCISES.map((exercise) => exercise.id));
    const results: ExerciseResult[] = [];

    for (const entry of candidate.results) {
      if (!entry || typeof entry !== 'object') return null;
      const item = entry as Record<string, unknown>;
      if (
        typeof item.id !== 'string' ||
        !ids.has(item.id) ||
        typeof item.score !== 'number' ||
        typeof item.statLabel !== 'string' ||
        typeof item.statValue !== 'string' ||
        typeof item.verdict !== 'string'
      ) {
        return null;
      }

      let flicks: FlickMetrics | undefined;
      if (item.flicks && typeof item.flicks === 'object') {
        const rawFlicks = item.flicks as Record<string, unknown>;
        if (
          typeof rawFlicks.hits === 'number' &&
          typeof rawFlicks.total === 'number' &&
          typeof rawFlicks.avgMs === 'number' &&
          typeof rawFlicks.vScore === 'number'
        ) {
          const shots = num(rawFlicks.shots, rawFlicks.hits);
          flicks = {
            hits: rawFlicks.hits,
            shots,
            total: rawFlicks.total,
            avgMs: rawFlicks.avgMs,
            vScore: rawFlicks.vScore,
            accuracy: unit(
              num(rawFlicks.accuracy, shots > 0 ? rawFlicks.hits / shots : 0),
            ),
            overshootRate: unit(num(rawFlicks.overshootRate, 0)),
            bestMs: num(rawFlicks.bestMs, rawFlicks.avgMs),
            hScore: unit(num(rawFlicks.hScore, rawFlicks.vScore)),
          };
        }
      }

      let track: TrackMetrics | undefined;
      if (item.track && typeof item.track === 'object') {
        const rawTrack = item.track as Record<string, unknown>;
        track = {
          accuracy: unit(num(rawTrack.accuracy, 0.7)),
          meanError: Math.max(0, num(rawTrack.meanError, 1)),
          ratio: unit(num(rawTrack.ratio, 0)),
        };
      }

      const rawFeel = item.feel;
      const feel =
        typeof rawFeel === 'number' && Number.isFinite(rawFeel)
          ? Math.max(-1, Math.min(1, rawFeel))
          : undefined;

      results.push({
        id: item.id as ExerciseId,
        score: item.score,
        statLabel: item.statLabel,
        statValue: item.statValue,
        verdict: item.verdict,
        feel,
        flicks,
        track,
      });
    }

    const round =
      typeof candidate.round === 'number' &&
      Number.isFinite(candidate.round) &&
      candidate.round >= 1
        ? Math.round(candidate.round)
        : 1;

    return {
      results,
      date: candidate.date,
      baseline: parseBaseline(candidate.baseline),
      round,
      history: parseRoundHistory(candidate.history),
    };
  } catch {
    return null;
  }
}

function persistLastRun(payload: LastRun) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Private mode or blocked storage must not break the flow.
  }
}

function SiteHeader({ onHome }: { onHome: () => void }) {
  return (
    <header className="site-header">
      <button type="button" className="brand" onClick={onHome} aria-label="Zur Startseite">
        <span className="brand-mark">
          <CrosshairIcon />
        </span>
        <span className="brand-text">
          <strong>Sensfinder</strong>
          <small>Fortnite Aim Lab</small>
        </span>
      </button>
      <span className="header-chip">
        <BoltIcon /> {EXERCISES.length} Übungen pro Runde · ca. {ROUND_MINUTES} Min
      </span>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        <strong>Sensfinder</strong> · Inoffizieller Fan-Guide. Keine Verbindung zu Epic
        Games.
      </p>
      <p>Werte sind Startpunkte. Teste sie im Spiel, bevor du weitere Änderungen machst.</p>
    </footer>
  );
}

export function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [last, setLast] = useState<LastRun | null>(null);
  const [baseline, setBaseline] = useState<Baseline | null>(null);
  const [round, setRound] = useState(1);
  const [history, setHistory] = useState<RoundEntry[]>([]);
  const [autoRepeat, setAutoRepeat] = useState(false);
  const resultsRef = useRef<ExerciseResult[]>([]);
  const historyRef = useRef<RoundEntry[]>([]);

  useEffect(() => {
    const stored = readLastRun();
    setLast(stored);
    if (!stored) return;
    if (stored.baseline) setBaseline(stored.baseline);
    setRound(stored.round);
    historyRef.current = stored.history;
    setHistory(stored.history);
  }, []);

  const exercise = EXERCISES[step];
  const currentResult = results.find((result) => result.id === exercise.id);
  const applied = resolveSens(baseline);

  const goTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const complete = useCallback(
    (result: ExerciseResult) => {
      const before = resultsRef.current;
      const firstCompletion = before.length < EXERCISES.length;
      const next = [...before.filter((entry) => entry.id !== result.id), result];
      resultsRef.current = next;
      setResults(next);

      if (next.length === EXERCISES.length) {
        const quality = roundQuality(next);
        const nextReport = buildReport(next, baseline);
        const entry: RoundEntry = {
          round,
          values: sensValuesFromReport(nextReport),
          mean: quality.mean,
          weakest: quality.weakest,
          perfect: quality.perfect,
          date: Date.now(),
        };
        const nextHistory = firstCompletion
          ? [...historyRef.current, entry].slice(-HISTORY_LIMIT)
          : historyRef.current;

        if (firstCompletion) {
          historyRef.current = nextHistory;
          setHistory(nextHistory);
          if (perfectStreak(nextHistory) >= PERFECT_STREAK) setAutoRepeat(false);
        }

        const payload: LastRun = {
          results: next,
          date: Date.now(),
          baseline,
          round,
          history: nextHistory,
        };
        setLast(payload);
        persistLastRun(payload);
      }

      setScreen('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [baseline, round],
  );

  function startTest() {
    resultsRef.current = [];
    historyRef.current = [];
    setResults([]);
    setHistory([]);
    setRound(1);
    setAutoRepeat(false);
    setStep(0);
    setScreen('setup');
    goTop();
  }

  function showLast() {
    if (!last) return;
    resultsRef.current = last.results;
    historyRef.current = last.history;
    setResults(last.results);
    setHistory(last.history);
    setRound(last.round);
    setBaseline(last.baseline);
    setAutoRepeat(false);
    setScreen('results');
    goTop();
  }

  const nextRound = useCallback(
    (values: SensValues) => {
      setBaseline({ device: baseline?.device ?? 'mouse', values });
      setRound((value) => value + 1);
      resultsRef.current = [];
      setResults([]);
      setStep(0);
      setScreen('intro');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [baseline?.device],
  );

  function advance() {
    if (step >= EXERCISES.length - 1) {
      if (results.length === EXERCISES.length) setScreen('results');
    } else {
      setStep((value) => value + 1);
      setScreen('intro');
    }
    goTop();
  }

  return (
    <div className="app">
      <SiteHeader onHome={() => setScreen('start')} />

      <main className="main">
        {screen === 'start' ? (
          <StartScreen onStart={startTest} last={last} onShowLast={showLast} />
        ) : null}

        {screen === 'setup' ? (
          <SetupScreen
            initial={baseline}
            onStart={(next) => {
              setBaseline(next);
              setScreen('intro');
              goTop();
            }}
          />
        ) : null}

        {screen === 'intro' ? (
          <ExerciseIntro
            exercise={exercise}
            index={step}
            round={round}
            sens={applied.values}
            autoRepeat={autoRepeat}
            onAutoStop={() => setAutoRepeat(false)}
            onStart={() => {
              setScreen('run');
              goTop();
            }}
          />
        ) : null}

        {screen === 'run' ? (
          <Arena
            key={exercise.id}
            exercise={exercise}
            round={round}
            sens={applied.values}
            device={applied.device}
            onComplete={complete}
            onExit={() => setScreen('intro')}
          />
        ) : null}

        {screen === 'done' && currentResult ? (
          <ExerciseDone
            exercise={exercise}
            result={currentResult}
            index={step}
            onNext={advance}
          />
        ) : null}

        {screen === 'results' && results.length === EXERCISES.length ? (
          <ResultsScreen
            results={results}
            baseline={baseline}
            round={round}
            history={history}
            autoRepeat={autoRepeat}
            onAutoRepeat={setAutoRepeat}
            onNextRound={nextRound}
            onRestart={startTest}
            onHome={() => {
              setScreen('start');
              goTop();
            }}
          />
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
