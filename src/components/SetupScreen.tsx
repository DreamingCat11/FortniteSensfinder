import { useState } from 'react';
import {
  EXERCISES,
  SENS_KEYS,
  SENS_META,
  snapSens,
  type Baseline,
  type Device,
  type SensKey,
  type SensValues,
} from '../lib/sens';
import { ArrowIcon, GamepadIcon, MouseIcon } from './icons';

type Props = {
  initial: Baseline | null;
  onStart: (baseline: Baseline) => void;
};

type FieldState = Record<SensKey, string>;

const initialText = (initial: Baseline | null, key: SensKey): string => {
  const value = initial?.values[key];
  if (value === undefined) return '';
  return value.toFixed(1).replace('.', ',');
};

export function SetupScreen({ initial, onStart }: Props) {
  const [device, setDevice] = useState<Device>(initial?.device ?? 'mouse');
  const [fields, setFields] = useState<FieldState>(() => ({
    x: initialText(initial, 'x'),
    y: initialText(initial, 'y'),
    ads: initialText(initial, 'ads'),
    scope: initialText(initial, 'scope'),
  }));

  const update = (key: SensKey, raw: string) => {
    const cleaned = raw.replace(/[^0-9.,-]/g, '');
    setFields((current) => ({ ...current, [key]: cleaned }));
  };

  const submit = () => {
    const values: Partial<SensValues> = {};
    for (const key of SENS_KEYS) {
      const normalized = fields[key].replace(',', '.').trim();
      if (!normalized) continue;
      const parsed = Number(normalized);
      if (Number.isFinite(parsed)) values[key] = snapSens(key, parsed);
    }
    onStart({ device, values });
  };

  return (
    <section className="setup">
      <div className="progress-head">
        <div className="progress-steps" aria-hidden="true">
          {EXERCISES.map((exercise, index) => (
            <span key={exercise.id} className={index === 0 ? 'active' : undefined} />
          ))}
        </div>
        <span className="progress-label">Setup · vor Übung 1</span>
      </div>

      <div className="setup-grid">
        <div className="setup-copy">
          <p className="kicker">Dein Ausgangspunkt</p>
          <h1>
            Dein <span>Setup.</span>
          </h1>
          <p className="intro-lead">
            Trag deine aktuelle Sens ein. Dann zeigt das Ergebnis die genaue Änderung statt
            nur einen Startwert.
          </p>
          <p className="intro-body">
            Deine Werte laufen direkt in den Übungen mit: höher heißt schneller. Der Finder
            merkt, ob du überziehst oder hinterherkommst, und passt die Werte Runde für
            Runde an. Deine Eingaben bleiben lokal im Browser.
          </p>

          <div className="device-block">
            <span className="field-label">Womit spielst du?</span>
            <div className="device-toggle" role="group" aria-label="Eingabegerät">
              <button
                type="button"
                className={device === 'mouse' ? 'active' : ''}
                aria-pressed={device === 'mouse'}
                onClick={() => setDevice('mouse')}
              >
                <MouseIcon /> Maus
              </button>
              <button
                type="button"
                className={device === 'pad' ? 'active' : ''}
                aria-pressed={device === 'pad'}
                onClick={() => setDevice('pad')}
              >
                <GamepadIcon /> Controller
              </button>
            </div>
          </div>

          <button
            type="button"
            className="text-link setup-skip"
            onClick={() => onStart({ device, values: {} })}
          >
            Ohne Werte starten
          </button>
        </div>

        <aside className="panel setup-card">
          <div className="panel-head">
            <span>Aktuelle Sens</span>
            <span className="tag">Optional</span>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <div className="sens-inputs">
              {SENS_KEYS.map((key) => {
                const meta = SENS_META[key];
                return (
                  <label className="sens-input" key={key}>
                    <span>{meta.label}</span>
                    <span className="sens-input-box">
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        maxLength={6}
                        placeholder="z. B. 12,0"
                        value={fields[key]}
                        onChange={(event) => update(key, event.target.value)}
                        aria-label={`Aktuelle ${meta.label}`}
                      />
                      <span className="input-suffix">%</span>
                    </span>
                    <small>1,0–100,0 % · 0,1er-Schritte</small>
                  </label>
                );
              })}
            </div>

            <p className="setup-hint">
              Werte außerhalb des Fortnite-Bereichs werden auf 1,0–100,0 % begrenzt und
              auf 0,1 % gerundet. Alle vier Werte nutzen das gleiche Raster.
            </p>

            <div className="setup-actions">
              <button type="submit" className="btn btn-primary">
                Weiter zu Übung 1
                <ArrowIcon />
              </button>
              <p className="setup-note">Alle Felder sind optional. Leer lassen ist okay.</p>
            </div>
          </form>
        </aside>
      </div>
    </section>
  );
}
