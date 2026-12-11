import { EXERCISES, type ExerciseConfig, type ExerciseResult } from '../lib/sens';
import { ArrowIcon, CheckIcon } from './icons';

type Props = {
  exercise: ExerciseConfig;
  result: ExerciseResult;
  index: number;
  onNext: () => void;
};

export function ExerciseDone({ exercise, result, index, onNext }: Props) {
  const isLast = index === EXERCISES.length - 1;

  const headline =
    result.verdict === 'Stark'
      ? 'Stark gemacht.'
      : result.verdict === 'Solide'
        ? 'Solide Runde.'
        : 'Weiter geht’s.';

  const text =
    result.verdict === 'Stark'
      ? 'Sauber. Deine Werte aus dieser Übung fließen direkt in die Auswertung ein.'
      : result.verdict === 'Solide'
        ? 'Gute Basis. Diese Übung fließt zusammen mit den anderen in deine Auswertung ein.'
        : 'Kein Problem. Deine anderen Übungen gleichen das in der Auswertung aus.';

  return (
    <section className="done">
      <div className="done-card panel">
        <span className="done-check">
          <CheckIcon />
        </span>
        <p className="kicker">{exercise.eyebrow}</p>
        <h2>{headline}</h2>
        <p className="done-text">{text}</p>

        <div className="done-stats">
          <div>
            <span>{result.statLabel}</span>
            <strong>{result.statValue}</strong>
          </div>
          {result.flicks ? (
            <>
              <div>
                <span>Treffer</span>
                <strong>
                  {result.flicks.hits} / {result.flicks.total}
                </strong>
              </div>
              <div>
                <span>Trefferquote</span>
                <strong>{Math.round(result.flicks.accuracy * 100)} %</strong>
              </div>
            </>
          ) : null}
          {result.track ? (
            <div>
              <span>Präzision</span>
              <strong>{Math.round(result.track.accuracy * 100)} %</strong>
            </div>
          ) : null}
          <div>
            <span>Bewertung</span>
            <strong className="done-verdict">{result.verdict}</strong>
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={onNext}>
          {isLast ? 'Ergebnis ansehen' : `Weiter: ${EXERCISES[index + 1].title}`}
          <ArrowIcon />
        </button>
      </div>
    </section>
  );
}
