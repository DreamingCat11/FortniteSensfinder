import {
  EXERCISES,
  SENS_KEYS,
  SENS_META,
  formatSens,
  type ExerciseConfig,
  type ExerciseId,
  type SensKey,
  type SensValues,
} from '../lib/sens';
import { ArrowIcon, BoltIcon, ClockIcon, TargetIcon } from './icons';

type Props = {
  exercise: ExerciseConfig;
  index: number;
  round: number;
  sens: Partial<SensValues> | null;
  autoRepeat: boolean;
  onAutoStop: () => void;
  onStart: () => void;
};

function SvgCrosshair({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#f3f8ff" strokeWidth="1.4" strokeLinecap="round">
      <path d={`M${x - 13} ${y}h7M${x + 6} ${y}h7M${x} ${y - 13}v7M${x} ${y + 6}v7`} />
      <circle cx={x} cy={y} r="1.8" fill="#ffd54a" stroke="none" />
    </g>
  );
}

function Preview({ id }: { id: ExerciseId }) {
  const backgroundId = `preview-bg-${id}`;
  const gridId = `preview-grid-${id}`;

  return (
    <div className="preview">
      <svg viewBox="0 0 320 176" role="img" aria-label="Vorschau der Übung">
        <defs>
          <radialGradient id={backgroundId} cx="50%" cy="45%" r="72%">
            <stop offset="0%" stopColor="#123264" />
            <stop offset="100%" stopColor="#050d1f" />
          </radialGradient>
          <pattern id={gridId} width="22" height="22" patternUnits="userSpaceOnUse">
            <path
              d="M22 0H0V22"
              fill="none"
              stroke="rgba(110,170,255,0.10)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="320" height="176" fill={`url(#${backgroundId})`} />
        <rect width="320" height="176" fill={`url(#${gridId})`} />
        <path d="M0 88h320M160 0v176" stroke="rgba(110,170,255,0.10)" strokeWidth="1" />

        {id === 'tracking' ? (
          <g>
            <path
              className="preview-path"
              d="M32 124 C 96 40, 186 158, 288 56"
              fill="none"
              stroke="rgba(90,168,255,0.45)"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />
            <circle
              className="preview-pulse"
              cx="234"
              cy="86"
              r="17"
              fill="rgba(47,123,255,0.18)"
              stroke="#63b4ff"
              strokeWidth="2"
            />
            <circle
              cx="234"
              cy="86"
              r="10"
              fill="none"
              stroke="rgba(140,205,255,0.45)"
              strokeWidth="1.2"
            />
            <circle cx="234" cy="86" r="2.4" fill="#eef6ff" />
            <SvgCrosshair x={225} y={95} />
          </g>
        ) : null}

        {id === 'flicks' ? (
          <g>
            {[
              { x: 258, y: 50, r: 11 },
              { x: 66, y: 126, r: 9 },
              { x: 78, y: 54, r: 7 },
              { x: 250, y: 128, r: 8 },
            ].map((target) => (
              <g key={`${target.x}-${target.y}`}>
                <circle
                  cx={target.x}
                  cy={target.y}
                  r={target.r}
                  fill="rgba(47,123,255,0.16)"
                  stroke="#63b4ff"
                  strokeWidth="1.6"
                />
                <circle cx={target.x} cy={target.y} r="1.8" fill="#eef6ff" />
              </g>
            ))}
            <path
              d="M136 92 246 56"
              stroke="rgba(110,231,255,0.35)"
              strokeWidth="1.4"
              strokeDasharray="3 5"
            />
            <SvgCrosshair x={128} y={92} />
          </g>
        ) : null}

        {id === 'precision' ? (
          <g>
            <circle
              cx="192"
              cy="84"
              r="14"
              fill="none"
              stroke="rgba(90,168,255,0.28)"
              strokeWidth="1"
              strokeDasharray="2 4"
            />
            <circle
              className="preview-pulse"
              cx="192"
              cy="84"
              r="8"
              fill="rgba(47,123,255,0.22)"
              stroke="#63b4ff"
              strokeWidth="2"
            />
            <circle cx="192" cy="84" r="1.8" fill="#eef6ff" />
            <SvgCrosshair x={200} y={93} />
          </g>
        ) : null}

        {id === 'strafe' ? (
          <g>
            <path
              d="M44 104h232"
              stroke="rgba(110,231,255,0.3)"
              strokeWidth="1.4"
              strokeDasharray="4 6"
            />
            <path
              d="M44 104l10-4v8ZM276 104l-10-4v8Z"
              fill="rgba(110,231,255,0.5)"
            />
            <circle
              className="preview-pulse"
              cx="238"
              cy="88"
              r="16"
              fill="rgba(47,123,255,0.18)"
              stroke="#63b4ff"
              strokeWidth="2"
            />
            <circle cx="238" cy="88" r="2.4" fill="#eef6ff" />
            <SvgCrosshair x={150} y={96} />
          </g>
        ) : null}

        {id === 'scope' ? (
          <g>
            <circle
              cx="160"
              cy="88"
              r="66"
              fill="none"
              stroke="rgba(120,190,255,0.35)"
              strokeDasharray="2 6"
            />
            <circle
              cx="160"
              cy="88"
              r="52"
              fill="none"
              stroke="rgba(120,190,255,0.14)"
            />
            <path
              d="M160 16v10M160 150v10M88 88h10M222 88h10"
              stroke="rgba(140,200,255,0.4)"
              strokeWidth="1.5"
            />
            <circle
              className="preview-pulse"
              cx="176"
              cy="72"
              r="4.5"
              fill="rgba(47,123,255,0.35)"
              stroke="#63b4ff"
              strokeWidth="1.4"
            />
            <SvgCrosshair x={168} y={79} />
          </g>
        ) : null}

        {id === 'verticals' ? (
          <g>
            <path
              d="M148 148V30"
              stroke="rgba(110,231,255,0.3)"
              strokeWidth="1.4"
              strokeDasharray="4 6"
            />
            <path d="M148 30l-4 10h8ZM148 148l-4-10h8Z" fill="rgba(110,231,255,0.5)" />
            {[
              { x: 150, y: 34, r: 9 },
              { x: 196, y: 140, r: 10 },
            ].map((target) => (
              <g key={`v-${target.y}`}>
                <circle
                  cx={target.x}
                  cy={target.y}
                  r={target.r}
                  fill="rgba(47,123,255,0.16)"
                  stroke="#63b4ff"
                  strokeWidth="1.6"
                />
                <circle cx={target.x} cy={target.y} r="1.8" fill="#eef6ff" />
              </g>
            ))}
            <path
              d="M194 128 158 46"
              stroke="rgba(110,231,255,0.35)"
              strokeWidth="1.4"
              strokeDasharray="3 5"
            />
            <SvgCrosshair x={198} y={136} />
          </g>
        ) : null}

        {id === 'micro' ? (
          <g>
            <circle
              cx="180"
              cy="88"
              r="30"
              fill="none"
              stroke="rgba(120,190,255,0.18)"
              strokeDasharray="2 5"
            />
            <circle
              cx="180"
              cy="88"
              r="9"
              fill="rgba(47,123,255,0.2)"
              stroke="#63b4ff"
              strokeWidth="1.8"
            />
            <circle cx="180" cy="88" r="1.6" fill="#eef6ff" />
            <SvgCrosshair x={187} y={83} />
            <path
              d="M214 56l18-12M232 44h-9M232 44v9"
              stroke="rgba(110,231,255,0.35)"
              strokeWidth="1.2"
            />
          </g>
        ) : null}

        {id === 'switch' ? (
          <g>
            <circle
              cx="74"
              cy="80"
              r="14"
              fill="rgba(47,123,255,0.16)"
              stroke="#63b4ff"
              strokeWidth="1.8"
            />
            <circle cx="74" cy="80" r="2" fill="#eef6ff" />
            <circle
              cx="250"
              cy="96"
              r="12"
              fill="rgba(47,123,255,0.16)"
              stroke="#63b4ff"
              strokeWidth="1.8"
              opacity="0.65"
            />
            <circle cx="250" cy="96" r="2" fill="#eef6ff" opacity="0.65" />
            <path
              d="M96 66c42-22 88 42 130 18"
              fill="none"
              stroke="rgba(110,231,255,0.35)"
              strokeWidth="1.4"
              strokeDasharray="4 6"
            />
            <SvgCrosshair x={156} y={98} />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

export function ExerciseIntro({
  exercise,
  index,
  round,
  sens,
  autoRepeat,
  onAutoStop,
  onStart,
}: Props) {
  const sensText = (key: SensKey): string => {
    const value = sens?.[key];
    return value === undefined ? '–' : formatSens(key, value);
  };

  return (
    <section className="intro">
      <div className="progress-head">
        <div className="progress-steps" aria-hidden="true">
          {EXERCISES.map((item, itemIndex) => (
            <span
              key={item.id}
              className={itemIndex < index ? 'done' : itemIndex === index ? 'active' : ''}
            />
          ))}
        </div>
        <span className="progress-label">
          {round > 1 ? `Runde ${round} · ` : ''}Übung {index + 1} / {EXERCISES.length}
        </span>
      </div>

      <div className="intro-grid">
        <div className="intro-copy">
          <p className="kicker">{exercise.eyebrow}</p>
          <h1>{exercise.title}</h1>
          <p className="intro-lead">{exercise.lead}</p>
          <p className="intro-body">{exercise.body}</p>

          <div className="intro-round">
            <span className="intro-round-label">
              {round > 1 ? `Runde ${round} · diese Sens` : 'Deine Sens für diese Übung'}
            </span>
            <span className="intro-round-values">
              {SENS_KEYS.map((key) => (
                <span
                  key={key}
                  className={key === exercise.key ? 'is-active' : undefined}
                >
                  {SENS_META[key].short} {sensText(key)}
                </span>
              ))}
            </span>
            {autoRepeat ? (
              <button type="button" className="auto-pill" onClick={onAutoStop}>
                <BoltIcon /> Auto-Wiederholung · stoppen
              </button>
            ) : null}
            <p className="intro-round-note">
              Das Feld dreht mit{' '}
              <strong>{SENS_META[exercise.key].short}</strong>. Höher heißt schneller.
              Nach dieser Übung passt der Finder den Wert an dein Aim an.
            </p>
          </div>

          <div className="intro-actions">
            <button type="button" className="btn btn-primary" onClick={onStart}>
              Übung starten
              <ArrowIcon />
            </button>
            <span className="intro-time">
              <ClockIcon />
              {exercise.duration
                ? `${exercise.duration} Sekunden`
                : `${exercise.targets} Ziele · max. 60 s`}
            </span>
          </div>
        </div>

        <aside className="intro-card panel">
          <Preview id={exercise.id} />
          <div className="intro-frame">
            <span>Sens-Fokus</span>
            <strong>{exercise.sensKey}</strong>
          </div>
          <ul className="intro-tips">
            {exercise.tips.map((tip, tipIndex) => (
              <li key={tip}>
                <span>0{tipIndex + 1}</span>
                {tip}
              </li>
            ))}
          </ul>
          <div className="intro-goal">
            <TargetIcon />
            <div>
              <small>Dein Ziel</small>
              <span>{exercise.goal}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
