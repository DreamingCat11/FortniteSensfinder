import { useEffect, useMemo, useRef, useState } from 'react';
import {
  EXERCISES,
  FEEL_TEXT,
  PERFECT_MEAN,
  PERFECT_STREAK,
  PERFECT_WEAKEST,
  SENS_META,
  buildReport,
  formatDelta,
  formatRange,
  formatSens,
  perfectStreak,
  reportToText,
  roundQuality,
  sensValuesFromReport,
  type Baseline,
  type ExerciseResult,
  type FeelBand,
  type RoundEntry,
  type SensValues,
} from '../lib/sens';
import { Radar } from './Radar';
import { ArrowIcon, CheckIcon, CopyIcon, ResetIcon } from './icons';

const AUTO_SECONDS = 10;

type Props = {
  results: ExerciseResult[];
  baseline: Baseline | null;
  round: number;
  history: RoundEntry[];
  autoRepeat: boolean;
  onAutoRepeat: (on: boolean) => void;
  onNextRound: (values: SensValues) => void;
  onRestart: () => void;
  onHome: () => void;
};

function copyWithSelection(text: string): boolean {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const success = document.execCommand('copy');
    area.remove();
    return success;
  } catch {
    return false;
  }
}

async function copyText(text: string): Promise<boolean> {
  // Try the synchronous path first: some embedded browsers never settle the
  // clipboard promise, which would leave the button without feedback.
  if (copyWithSelection(text)) return true;
  if (!navigator.clipboard?.writeText) return false;

  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(new Error('clipboard timeout')), 1200);
      }),
    ]);
    return true;
  } catch {
    return false;
  }
}

const confidenceNote = (confidence: number) =>
  confidence >= 0.82
    ? 'Deine Übungen passen gut zusammen. Die Werte sind ein belastbarer Startpunkt.'
    : confidence >= 0.66
      ? 'Die Werte streuen etwas. Teste sie im Spiel und justiere in kleinen Schritten.'
      : 'Die Messung ist grob. Wiederhole den Test nach etwas Übung für stabilere Werte.';

const feelClass = (band: FeelBand) =>
  band === 'fast' || band === 'slightly-fast'
    ? 'fast'
    : band === 'slow' || band === 'slightly-slow'
      ? 'slow'
      : band === 'good'
        ? 'good'
        : 'unknown';

const percent = (value: number) => `${Math.round(value * 100)} %`;

export function ResultsScreen({
  results,
  baseline,
  round,
  history,
  autoRepeat,
  onAutoRepeat,
  onNextRound,
  onRestart,
  onHome,
}: Props) {
  const report = useMemo(() => buildReport(results, baseline), [results, baseline]);
  const quality = roundQuality(results);
  const streak = perfectStreak(history);
  const targetReached = streak >= PERFECT_STREAK;
  const currentEntry = history.length > 0 ? history[history.length - 1] : null;
  const recentHistory = history.slice(-8);
  const [copyState, setCopyState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [countdown, setCountdown] = useState(AUTO_SECONDS);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!autoRepeat || targetReached) {
      setCountdown(AUTO_SECONDS);
      return;
    }

    setCountdown(AUTO_SECONDS);
    const tick = window.setInterval(() => {
      setCountdown((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    const timer = window.setTimeout(() => {
      onNextRound(sensValuesFromReport(report));
    }, AUTO_SECONDS * 1000);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timer);
    };
  }, [autoRepeat, targetReached, report, onNextRound]);

  const hasDelta = report.rows.some((row) => row.delta !== null);
  const deviceNote =
    report.device === 'pad'
      ? 'Controller: Stick-Kurve und Deadzone beim Testen nicht verändern.'
      : report.device === 'mouse'
        ? 'Maus: DPI und Windows-Zeiger beim Testen nicht verändern.'
        : 'Maus oder Controller: Eingabegerät beim Testen nicht wechseln.';

  async function handleCopy() {
    const success = await copyText(reportToText(report));
    setCopyState(success ? 'ok' : 'fail');
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), 2800);
  }

  const startNextRound = () => onNextRound(sensValuesFromReport(report));

  return (
    <section className="results">
      <header className="result-head">
        <p className="kicker">Dein Ergebnis</p>
        <h1>
          Deine <span>Sens.</span>
        </h1>
        <p className="lead">
          Deine Übungen liefen mit deinen Sens. Der Finder hat sie an dein Aim angepasst.
          Wiederhole die Runden mit den neuen Vorschlägen, bis dein Aim fast perfekt sitzt.
        </p>
        <div className="result-profile">
          <span>Aim-Profil</span>
          <strong>{report.profile}</strong>
          <span className="profile-sep" aria-hidden="true">
            ·
          </span>
          <span className="profile-note">
            {report.confidenceLabel} · Runde {round} · {results.length} von{' '}
            {EXERCISES.length} Übungen
          </span>
        </div>
      </header>

      <section className={`panel round-panel${targetReached ? ' is-perfect' : ''}`}>
        <div className="panel-head">
          <span>Runden-Modus</span>
          <span className="tag">Runde {round}</span>
        </div>

        <div className="round-body">
          <div className="round-main">
            {targetReached ? (
              <div className="round-perfect" role="status">
                <CheckIcon />
                <div>
                  <strong>Fast perfekt.</strong>
                  <p>
                    Zwei Runden in Folge mit mindestens {percent(PERFECT_MEAN)} im Schnitt
                    und keiner Übung unter {percent(PERFECT_WEAKEST)}. Der Auto-Modus
                    stoppt hier.
                  </p>
                </div>
              </div>
            ) : (
              <p className="round-lead">
                Spiele die {EXERCISES.length} Übungen noch einmal. Das Feld dreht mit den
                Werten unten – so testest du sie direkt. Nach der Runde passt der Finder
                sie weiter an dein Aim an.
              </p>
            )}

            <div className="round-stats">
              <div className="round-stat">
                <span>Diese Runde</span>
                <strong>
                  {Math.round(quality.mean * 100)} <em>%</em>
                </strong>
              </div>
              <div className="round-stat">
                <span>Schwächste Übung</span>
                <strong>
                  {Math.round(quality.weakest * 100)} <em>%</em>
                </strong>
              </div>
              <div className="round-stat">
                <span>Serie am Ziel</span>
                <strong>
                  {Math.min(streak, PERFECT_STREAK)} <em>/ {PERFECT_STREAK}</em>
                </strong>
              </div>
            </div>

            <p className="round-target">
              Ziel: <strong>{percent(PERFECT_MEAN)} im Schnitt</strong> und keine Übung
              unter <strong>{percent(PERFECT_WEAKEST)}</strong> – zwei Runden in Folge.
            </p>
            <p className="round-target">
              {report.calibration.measured.length === 0
                ? 'Noch keine Messung für die Werte. Starte die Runde erneut, damit der Finder sie anpassen kann.'
                : report.calibration.changed.length === 0
                  ? 'Alle gemessenen Werte passen zu deinem Aim. Bleib auf diesem Level.'
                  : `Angepasst: ${report.calibration.changed.length} von ${report.calibration.measured.length} gemessenen Werten.`}
            </p>
            {quality.perfect && !targetReached ? (
              <p className="round-target">
                Diese Runde sitzt. Noch eine Runde auf diesem Level, dann ist das Ziel
                erreicht.
              </p>
            ) : null}

            <div className="round-actions">
              <button type="button" className="btn btn-primary" onClick={startNextRound}>
                {targetReached ? 'Noch eine Runde' : `Runde ${round + 1} starten`}
                <ArrowIcon />
              </button>
              {!targetReached && autoRepeat ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => onAutoRepeat(false)}
                >
                  Auto stoppen
                </button>
              ) : null}
              {!targetReached ? (
                <label className="round-toggle">
                  <input
                    type="checkbox"
                    checked={autoRepeat}
                    onChange={(event) => onAutoRepeat(event.target.checked)}
                  />
                  Automatisch wiederholen
                </label>
              ) : null}
            </div>

            {autoRepeat && !targetReached ? (
              <p className="round-auto">
                <span className="sr-only" role="status">
                  Automatische Wiederholung ist an. Die nächste Runde startet nach etwa{' '}
                  {AUTO_SECONDS} Sekunden.
                </span>
                Nächste Runde startet in{' '}
                <strong aria-hidden="true">{countdown} s</strong>. Die vorgeschlagenen
                Werte gelten dann als Ausgangspunkt.
              </p>
            ) : null}
          </div>

          <div className="round-side">
            <span className="round-side-title">Sens für die nächste Runde</span>
            <ul className="round-values">
              {report.rows.map((row) => (
                <li key={row.key}>
                  <span className="round-value-name">
                    {SENS_META[row.key].short}
                    <em className={`feel-chip ${feelClass(row.feelBand)}`}>
                      {FEEL_TEXT[row.feelBand]}
                    </em>
                  </span>
                  <strong>{formatSens(row.key, row.value)}</strong>
                </li>
              ))}
            </ul>
            <p className="round-side-note">
              Stell diese Werte in Fortnite ein. Die nächste Runde läuft im Feld mit genau
              diesen Werten. Der Chip zeigt, wie der Wert in dieser Runde saß: „zu schnell“
              heißt, du hast überzogen – dann geht der Wert runter.
            </p>
          </div>
        </div>

        {recentHistory.length > 0 ? (
          <div className="round-history-wrap">
            <span className="round-side-title">
              Bisherige Runden
              {history.length > recentHistory.length
                ? ` · letzte ${recentHistory.length} von ${history.length}`
                : ''}
            </span>
            <ol className="round-chips">
              {recentHistory.map((entry) => (
                <li
                  key={`${entry.round}-${entry.date}`}
                  className={`round-chip${entry.perfect ? ' perfect' : ''}${
                    entry === currentEntry ? ' current' : ''
                  }`}
                  title={`X ${formatSens('x', entry.values.x)} · Y ${formatSens(
                    'y',
                    entry.values.y,
                  )} · Zielen ${formatSens('ads', entry.values.ads)} · Fernrohr ${formatSens(
                    'scope',
                    entry.values.scope,
                  )}`}
                >
                  <span>Runde {entry.round}</span>
                  <strong>Ø {Math.round(entry.mean * 100)} %</strong>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </section>

      <div className="results-grid">
        <div className="panel result-panel">
          <div className="panel-head">
            <span>Empfohlene Sens</span>
            <span className="tag">0,1er-Raster</span>
          </div>

          <div className="sens-rows">
            {report.rows.map((row, index) => (
              <div className="sens-row" key={row.key}>
                <div className="sens-label">
                  <span>{row.label}</span>
                  <small>{row.reason}</small>
                </div>
                <div className="sens-track">
                  <div
                    className="sens-bar"
                    role="img"
                    aria-label={`${row.label}: ${formatSens(row.key, row.value)}. Testspanne ${formatRange(row.key, row.low, row.high)}.`}
                  >
                    <span
                      className="sens-fill"
                      style={{
                        width: `${row.value}%`,
                        animationDelay: `${180 + index * 90}ms`,
                      }}
                    />
                    <span
                      className="sens-corridor"
                      style={{
                        left: `${row.low}%`,
                        width: `${Math.max(0.8, row.high - row.low)}%`,
                      }}
                    />
                  </div>
                  <span className="sens-scale" aria-hidden="true">
                    <span>{formatSens(row.key, 1)}</span>
                    <span className="sens-span">
                      Korridor {formatRange(row.key, row.low, row.high)}
                    </span>
                    <span>{formatSens(row.key, 100)}</span>
                  </span>
                </div>
                <div className="sens-value-wrap">
                  <span className="sens-value">{formatSens(row.key, row.value)}</span>
                  {row.delta !== null ? (
                    <span
                      className={`sens-delta ${
                        row.delta > 0 ? 'up' : row.delta < 0 ? 'down' : 'same'
                      }`}
                    >
                      {row.delta === 0
                        ? 'passt'
                        : `${row.delta > 0 ? '↑' : '↓'} ${formatDelta(row.key, row.delta)}`}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="result-actions">
            <button type="button" className="btn btn-ghost" onClick={handleCopy}>
              {copyState === 'ok' ? <CheckIcon /> : <CopyIcon />}
              {copyState === 'ok' ? 'Kopiert' : 'Werte kopieren'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onRestart}>
              <ResetIcon />
              Neuer Test
            </button>
          </div>
          <p className="copy-status" role="status">
            {copyState === 'ok'
              ? 'In die Zwischenablage kopiert.'
              : copyState === 'fail'
                ? 'Kopieren blockiert – schreib die Werte kurz ab.'
                : ''}
          </p>
          <p className="result-note">
            Der gelbe Korridor ist deine Testspanne. Balken und Wert zeigen die Position
            im erlaubten Bereich von 1,0 bis 100,0 %.
          </p>
          <p className="result-note">
            {hasDelta ? 'Die Pfeile zeigen die Änderung zu deiner eingetragenen Sens. ' : ''}
            {deviceNote} Übernehmen: <strong>Einstellungen → Steuerung → Empfindlichkeit</strong>.
            Deine letzte Auswertung wird lokal im Browser gespeichert.
          </p>
          <p className="result-note">
            Alle Werte: 1,0–100,0 % · 0,1er-Schritte.
          </p>
        </div>

        <div className="result-side">
          <div className="panel radar-panel">
            <div className="panel-head">
              <span>Aim-Profil</span>
              <span className="tag">Leistung</span>
            </div>
            <Radar points={report.radar} />
            <p className="profile-text">{report.profileText}</p>
          </div>

          <div className="panel tips-panel">
            <div className="panel-head">
              <span>Feinjustierung</span>
              <span className="tag">Plan</span>
            </div>
            <ul>
              {report.fineTune.map((tip, index) => (
                <li key={tip}>
                  <span>0{index + 1}</span>
                  <p>{tip}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel metrics-panel">
            <div className="panel-head">
              <span>Messwerte</span>
              <span className="tag">Detail</span>
            </div>
            <ul className="check-list">
              {report.diagnostics.map((entry) => (
                <li key={entry.id}>
                  <div className="check-copy">
                    <strong>{entry.label}</strong>
                    <small>{entry.detail}</small>
                  </div>
                  <span className="check-score">
                    {Math.round(entry.score * 100)}
                    <span>%</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="confidence">
              <div className="confidence-head">
                <span>{report.confidenceLabel}</span>
                <strong>{Math.round(report.confidence * 100)} %</strong>
              </div>
              <div className="confidence-bar" aria-hidden="true">
                <span style={{ width: `${report.confidence * 100}%` }} />
              </div>
              <p>{confidenceNote(report.confidence)}</p>
            </div>
          </div>

          <details className="panel explain-panel">
            <summary>
              <span>Wie entstehen die Werte?</span>
              <span className="explain-toggle" aria-hidden="true">
                +
              </span>
            </summary>
            <div className="explain-body">
              <p>
                Das Übungsfeld dreht mit dem Wert, den du eingetragen hast. Höher heißt
                schneller. Der Finder misst bei jeder Übung, ob du überziehst oder
                hinterherkommst, und verschiebt den Wert Runde für Runde in die richtige
                Richtung:
              </p>
              <ul>
                <li>
                  <strong>X-Achse (1,0–100,0 %, 0,1er-Schritte):</strong> Tracking,
                  Flicks, Strafe-Tracking und Zielwechsel.
                </li>
                <li>
                  <strong>Y-Achse (1,0–100,0 %, 0,1er-Schritte):</strong> vertikale
                  Flicks nach oben und unten.
                </li>
                <li>
                  <strong>Zielen (1,0–100,0 %, 0,1er-Schritte):</strong> Feinzielen und
                  Mikro-Tracking am kleinen Ziel.
                </li>
                <li>
                  <strong>Zielfernrohr (1,0–100,0 %, 0,1er-Schritte):</strong> das
                  winzige Ziel auf Distanz.
                </li>
              </ul>
              <p>
                Der gelbe Korridor ist die empfohlene Testspanne. Er wird schmaler, wenn
                deine Übungen ähnlich gut laufen.
              </p>
              <p>
                {report.device === 'pad'
                  ? 'Controller: Der Finder rechnet im Look-Sens-Bereich und bei Zielen/Fernrohr niedriger. Stick-Kurve, Deadzone und Aim-Assist bleiben außen vor.'
                  : 'Maus: DPI und Windows-Zeiger verändern das Gefühl im Spiel. Das Feld simuliert deine Sens, deshalb ist der Wert ein sehr guter Startpunkt – prüfe ihn trotzdem im Kreativmodus.'}{' '}
                Erst testen, dann feinjustieren.
              </p>
            </div>
          </details>
        </div>
      </div>

      <div className="results-bottom">
        <button type="button" className="text-link" onClick={onHome}>
          Zur Startseite
        </button>
      </div>
    </section>
  );
}
