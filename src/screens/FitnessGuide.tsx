import { ArrowLeft, ArrowRight, Info } from "../components/Icons";
import { Display } from "../components/Typography";
import { CATEGORIES, DEFAULT_PREFS, WEEKDAYS } from "../data/content";
import {
  FIT_AGE,
  FIT_AUDIENCE,
  FIT_AVOID_ALL,
  FIT_SAFETY,
  FIT_SOURCES,
  FIT_WITH,
  FUEL,
  FUEL_NOTES,
  SORE_FLAGS,
  SORE_HELPS,
  SORE_INTRO,
  SORE_PREVENT,
  SORE_SCALE,
  dose,
  fitGroup,
  gymDay,
  type FitItem,
  type FuelItem,
} from "../data/fitness";
import { GUIDE_DISCLAIMER } from "../data/conditionGuides";
import { AGE_BANDS, type AgeBandId } from "../data/labRanges";
import { weekdayIndex } from "../lib/time";
import { useApp } from "../state/AppState";

const SECTIONS = [
  ["week", "Your week"],
  ["do", "Recommended"],
  ["avoid", "Avoid"],
  ["sore", "Sore muscles"],
  ["fuel", "Food and drink"],
  ["safety", "Safety"],
  ["sources", "References"],
] as const;

const VERDICT = {
  helps: ["Helps most", "verdict verdict-recommended"],
  some: ["Helps a little", "verdict verdict-optional"],
  little: ["Little help", "verdict verdict-limited"],
} as const;

/** Link to the training guide, with today's session. Shown with the Fitness/Gym focus. */
export function FitnessGuideLink({ onOpen }: { onOpen: () => void }) {
  const { profile, prefs, now } = useApp();
  const today = gymDay({ age: prefs.age, approach: prefs.approach, categories: profile?.categories ?? [] }, weekdayIndex(now));
  return (
    <button type="button" className="guide-link glass" onClick={onOpen}>
      <span className="guide-link-emoji" aria-hidden="true">
        💪
      </span>
      <span className="guide-link-text">
        <span className="guide-link-title">Your training guide</span>
        <span className="guide-link-sub">
          Today: {today.title}, {today.minutes} min. Workouts to do and avoid, sore muscles, food and drink
        </span>
      </span>
      <ArrowRight size={18} />
    </button>
  );
}

function Items({ items }: { items: readonly FitItem[] }) {
  return (
    <ul className="guide-tips">
      {items.map((i) => (
        <li key={i.name} className="guide-tip glass">
          <span className="guide-tip-icon" aria-hidden="true">
            {i.icon}
          </span>
          <div>
            <p className="guide-tip-title">{i.name}</p>
            <p className="guide-tip-body">{i.why}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function FitnessGuide({ onBack }: { onBack: () => void }) {
  const { profile, updateProfile, now } = useApp();
  const prefs = profile?.prefs ?? { ...DEFAULT_PREFS };
  const categories = profile?.categories ?? [];
  const person = { age: prefs.age, approach: prefs.approach, categories };
  const group = fitGroup(prefs.age);
  const age = FIT_AGE[group];
  const forYou = FIT_WITH.filter((w) => categories.includes(w.id)).map((w) => ({ ...w, cat: CATEGORIES.find((c) => c.id === w.id)! }));
  const audience = FIT_AUDIENCE[prefs.audience];
  const todayIndex = weekdayIndex(now);

  const setAge = (v: string) => {
    const { age: _drop, ...rest } = prefs;
    updateProfile({ prefs: v ? { ...rest, age: v as AgeBandId } : rest });
  };
  const fuel = (items: readonly FuelItem[]) => items.filter((i) => !i.diets || i.diets.includes(prefs.diet)).map((i) => <li key={i.text}>{i.text}</li>);

  return (
    <div className="guide-screen fit-guide">
      <header className="screen-head guide-head">
        <button type="button" className="link-btn guide-back" onClick={onBack}>
          <ArrowLeft size={16} /> Back
        </button>
        <Display as="h1" className="t-title">
          <span aria-hidden="true">💪</span> Your training guide
        </Display>
        <p className="lede">What to train, what to leave out, how to look after sore muscles, and what to eat and drink around it.</p>
      </header>

      <nav className="chip-row guide-toc" aria-label="On this page">
        {SECTIONS.map(([id, label]) => (
          <a key={id} className="chip" href={`#f-${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <section id="f-week" className="guide-section glass" aria-labelledby="f-week-h">
        <h2 id="f-week-h" className="guide-h">
          Your week
        </h2>
        <div className="num-person">
          <p className="num-for">{prefs.age ? `Plan for ages ${age.label}` : "A middle-of-the-road plan"}</p>
          <label className="num-pick">
            <span>Age</span>
            <select value={prefs.age ?? ""} onChange={(e) => setAge(e.target.value)}>
              <option value="">Not set</option>
              {AGE_BANDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!prefs.age && <p className="num-hint">Set your age to get the plan that fits you. Your daily routine changes with it.</p>}
        <p className="guide-p">{age.summary}</p>
        <ol className="fit-week">
          {WEEKDAYS.map((name, i) => {
            const d = gymDay(person, i);
            return (
              <li key={name} className={i === todayIndex ? "is-today" : undefined} aria-current={i === todayIndex ? "date" : undefined}>
                <span className="fit-day">{name.slice(0, 3)}</span>
                <span>
                  <strong>{d.title}</strong> · {d.minutes} min
                  <span className="fit-detail">{d.detail}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="guide-p">
          <strong>For each lift:</strong> {dose(group, categories)}. Rest one to three minutes between sets.
        </p>
      </section>

      <section id="f-do" className="guide-section" aria-labelledby="f-do-h">
        <h2 id="f-do-h" className="guide-h">
          Recommended workouts
        </h2>
        <Items items={age.recommended} />
        {forYou.length > 0 && (
          <>
            <h3 className="guide-h3">With your other focus areas</h3>
            <Items items={forYou.map((w) => ({ icon: w.cat.emoji, name: w.cat.label, why: w.doThis }))} />
          </>
        )}
        {audience && (
          <>
            <h3 className="guide-h3">Good to know</h3>
            <Items items={[audience]} />
          </>
        )}
      </section>

      <section id="f-avoid" className="guide-section" aria-labelledby="f-avoid-h">
        <h2 id="f-avoid-h" className="guide-h">
          Workouts to avoid
        </h2>
        <Items items={[...age.avoid, ...FIT_AVOID_ALL]} />
        {forYou.length > 0 && (
          <>
            <h3 className="guide-h3">With your other focus areas</h3>
            <Items items={forYou.map((w) => ({ icon: w.cat.emoji, name: w.cat.label, why: w.avoid }))} />
          </>
        )}
      </section>

      <section id="f-sore" className="guide-section" aria-labelledby="f-sore-h">
        <h2 id="f-sore-h" className="guide-h">
          Sore muscles after a workout
        </h2>
        <p className="guide-p">{SORE_INTRO}</p>
        <h3 className="guide-h3">Should you train today?</h3>
        <table className="num-table glass fit-scale">
          <thead>
            <tr>
              <th scope="col">Soreness</th>
              <th scope="col">Score</th>
              <th scope="col">What to do</th>
            </tr>
          </thead>
          <tbody>
            {SORE_SCALE.map((s) => (
              <tr key={s.label} className={`num-row tone-${s.tone}`}>
                <th scope="row">
                  <span className="num-dot" aria-hidden="true" />
                  {s.label}
                </th>
                <td className="num-range">{s.range}</td>
                <td>{s.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="guide-h3">What eases it</h3>
        <ul className="supp-list">
          {SORE_HELPS.map((h) => (
            <li key={h.name} className="supp glass">
              <div className="supp-top">
                <span className="supp-icon" aria-hidden="true">
                  {h.icon}
                </span>
                <p className="supp-name">{h.name}</p>
                <span className={VERDICT[h.verdict][1]}>{VERDICT[h.verdict][0]}</span>
              </div>
              <p className="supp-body">{h.why}</p>
            </li>
          ))}
        </ul>
        <div className="cond-plan fit-gap">
          <div className="glass cond-plan-col">
            <h3 className="guide-h3">Less soreness next time</h3>
            <ul className="cond-list">
              {SORE_PREVENT.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="glass cond-plan-col">
            <h3 className="guide-h3">Not normal soreness: get help</h3>
            <ul className="cond-list cond-flags">
              {SORE_FLAGS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="f-fuel" className="guide-section" aria-labelledby="f-fuel-h">
        <h2 id="f-fuel-h" className="guide-h">
          Food and drink around training
        </h2>
        <div className="cond-plan">
          {FUEL.map((f) => (
            <div key={f.when} className="glass cond-plan-col">
              <h3 className="guide-h3">
                <span aria-hidden="true">{f.icon}</span> {f.when}
              </h3>
              <p className="guide-p">{f.why}</p>
              <p className="fit-label">Drink</p>
              <ul className="cond-list">{fuel(f.drink)}</ul>
              <p className="fit-label">Eat</p>
              <ul className="cond-list">{fuel(f.eat)}</ul>
            </div>
          ))}
        </div>
        <ul className="cond-list fit-gap">
          {FUEL_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      <section id="f-safety" className="guide-section glass" aria-labelledby="f-safety-h">
        <h2 id="f-safety-h" className="guide-h">
          Before you start
        </h2>
        <ul className="cond-list cond-checks">
          {FIT_SAFETY.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section id="f-sources" className="guide-section" aria-labelledby="f-sources-h">
        <h2 id="f-sources-h" className="guide-h">
          References
        </h2>
        <ol className="cond-sources">
          {FIT_SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <p className="footnote">
        <Info size={14} /> {GUIDE_DISCLAIMER}
      </p>
      <button type="button" className="link-btn guide-back guide-back-end" onClick={onBack}>
        <ArrowLeft size={16} /> Back
      </button>
    </div>
  );
}
