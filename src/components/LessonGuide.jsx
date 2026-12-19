import Lumi from './Lumi.jsx';

/**
 * A step-by-step lesson over the sheet: the steps done so far stay as faint lines, the step to draw now is a
 * dotted line that slowly runs, and a bar at the top holds ✗ (stop), Lumi with a dot per step (a tap on her says
 * the step again) and the big arrow to the next step, which beckons once something was drawn. The guide is not
 * part of the drawing: it's never saved.
 */
export default function LessonGuide({ lesson, step, hasDrawn, isWide = false, onNext, onSay, onStop }) {
  const isLast = step === lesson.steps.length - 1;
  return (
    <>
      {/* Lessons are drawn on the tall sheet; on a wide one the same shapes sit a little smaller in the middle. */}
      <svg className="lesson-lines" viewBox={isWide ? '0 0 800 640' : '0 0 800 1000'} preserveAspectRatio="none" aria-hidden="true">
        <g transform={isWide ? 'translate(144 0) scale(0.64)' : undefined}>
          {lesson.steps.slice(0, step).map((s, i) => (
            <path key={i} d={s.d} className="lesson-done" />
          ))}
          <path key={`glow-${step}`} d={lesson.steps[step].d} className="lesson-glow" />
          <path key={`now-${step}`} d={lesson.steps[step].d} className="lesson-now" />
        </g>
      </svg>
      <div className="lesson-bar" role="group" aria-label={`Draw a ${lesson.name}, step ${step + 1} of ${lesson.steps.length}`}>
        <button className="round lesson-stop" onClick={onStop} aria-label="Stop the lesson">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <button className="lesson-say" onClick={onSay} aria-label={`Step ${step + 1}: ${lesson.steps[step].say}`}>
          <Lumi />
          <span className="lesson-dots" aria-hidden="true">
            {lesson.steps.map((_, i) => (
              <i key={i} className={i < step ? 'done' : i === step ? 'now' : ''} />
            ))}
          </span>
        </button>
        <button className={`round lesson-next ${hasDrawn ? 'beckon' : ''}`} onClick={onNext} aria-label={isLast ? 'All done!' : 'Next step'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={isLast ? 'M5 12.5l4.5 4.5L19 7.5' : 'M5 12h13M13 6l6 6-6 6'} />
          </svg>
        </button>
      </div>
    </>
  );
}
