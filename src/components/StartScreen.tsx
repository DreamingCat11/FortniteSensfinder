import {
  EXERCISES,
  ROUND_MINUTES,
  buildReport,
  formatSens,
  type Baseline,
  type ExerciseResult,
  type RoundEntry,
} from '../lib/sens';
import {
  ArrowIcon,
  BoltIcon,
  ClockIcon,
  CrosshairIcon,
  MouseIcon,
  TargetIcon,
} from './icons';

export type LastRun = {
  results: ExerciseResult[];
  date: number;
  baseline: Baseline | null;
  round: number;
  history: RoundEntry[];
};

type Props = {
  onStart: () => void;
  last: LastRun | null;
  onShowLast: () => void;
};

export function StartScreen({ onStart, last, onShowLast }: Props) {
  const lastReport = last ? buildReport(last.results, last.baseline) : null;
  const lastDate = last ? new Date(last.date) : null;
  const dateLabel =
    lastDate && !Number.isNaN(lastDate.getTime())
      ? new Intl.DateTimeFormat('de-DE', {
          day: '2-digit',
          month: '2-digit',
        }).format(lastDate)
      : '';

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">Fortnite Sens Finder</p>
          <h1>
            Finde deine
            <span>perfekte Sens.</span>
          </h1>
          <p className="lead">
            {EXERCISES.length} kurze Übungen testen dein Aim direkt mit deiner Sens. Nach
            jeder Runde passt der Finder X-Achse, Y-Achse, Zielen und Zielfernrohr an dein
            Aim an – im Fortnite-Raster von 1,0 bis 100,0 %, in 0,1er-Schritten. Auf
            Wunsch mit der Differenz zu deiner aktuellen Sens.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onStart}>
              Test starten
              <ArrowIcon />
            </button>
            <span className="hero-meta">
              <ClockIcon /> ca. {ROUND_MINUTES} Minuten pro Runde
            </span>
          </div>

          <ul className="hero-chips">
            <li>
              <TargetIcon /> {EXERCISES.length} Übungen
            </li>
            <li>
              <MouseIcon /> Maus oder Controller
            </li>
            <li>
              <BoltIcon /> 1–100 % Raster
            </li>
          </ul>

          {lastReport && last ? (
            <button type="button" className="last-run" onClick={onShowLast}>
              <span>
                <span className="last-run-head">
                  Letzte Auswertung{last.round > 1 ? ` · Runde ${last.round}` : ''} ·{' '}
                  {dateLabel}
                </span>
                <span className="last-run-values">
                  X {formatSens('x', lastReport.x)} · Y {formatSens('y', lastReport.y)} ·
                  Zielen {formatSens('ads', lastReport.ads)} · Fernrohr{' '}
                  {formatSens('scope', lastReport.scope)}
                </span>
              </span>
              <ArrowIcon />
            </button>
          ) : null}
        </div>

        <div className="hero-side">
          <div className="panel steps">
            <div className="panel-head">
              <span>Dein Ablauf</span>
              <span className="tag">{EXERCISES.length} Übungen</span>
            </div>
            <ol>
              {EXERCISES.map((exercise, index) => (
                <li key={exercise.id}>
                  <span className="step-num">0{index + 1}</span>
                  <span className="step-copy">
                    <strong>{exercise.title}</strong>
                    <small>{exercise.sensKey}</small>
                  </span>
                  <span className="step-time">
                    {exercise.duration ? `${exercise.duration}s` : `${exercise.targets} Ziele`}
                  </span>
                </li>
              ))}
            </ol>
            <div className="panel-foot">
              Am Ende: deine Werte im Fortnite-Format. Jede weitere Runde passt sie
              genauer an.
            </div>
          </div>
          <div className="hero-badge">
            <CrosshairIcon />
            <span>Runde für Runde näher an deinem Aim.</span>
          </div>
        </div>
      </section>

      <section className="how" aria-label="So funktioniert der Test">
        <div className="how-card">
          <span>01 · Messen</span>
          <h3>Dein Aim zählt</h3>
          <p>
            Tracking, Flicks in beide Achsen, Strafe, Feinzielen, Mikro-Korrektur und
            Distanz. Acht Übungen decken alle vier Sens-Werte ab.
          </p>
        </div>
        <div className="how-card">
          <span>02 · Anpassen</span>
          <h3>Vier Werte</h3>
          <p>
            Jede Übung meldet, ob du überziehst oder hinterherkommst. Daraus passt der
            Finder X, Y, Zielen und Fernrohr Schritt für Schritt an.
          </p>
        </div>
        <div className="how-card">
          <span>03 · Wiederholen</span>
          <h3>Runde für Runde</h3>
          <p>
            Die nächste Runde läuft mit dem neuen Vorschlag. Zwei saubere Runden in Folge
            beenden den Auto-Modus – dann sitzt dein Aim.
          </p>
        </div>
      </section>
    </>
  );
}
