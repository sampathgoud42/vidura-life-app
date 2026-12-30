/**
 * Fitness / Gym focus: the weekly training plan (by age band and the person's other
 * focus areas) and the content of the training guide. Plain, claim-free guidance;
 * sources are listed in FIT_SOURCES.
 */
import type { ApproachId, AudienceId, CategoryId, DietId, ExerciseDay } from "./content";
import { AGE_BANDS, type AgeBandId } from "./labRanges";

// ── Weekly plan ───────────────────────────────────────────────────────────────
/** build: 18–39 · steady: 40–59, and when no age is set · strong: 60+ */
export type FitGroup = "build" | "steady" | "strong";

export function fitGroup(age?: AgeBandId): FitGroup {
  const from = AGE_BANDS.find((b) => b.id === age)?.from;
  if (from === undefined) return "steady";
  return from < 40 ? "build" : from < 60 ? "steady" : "strong";
}

export interface GymDay extends ExerciseDay {
  kind: "strength" | "cardio" | "rest";
  steps: string[];
}

interface Session extends ExerciseDay {
  kind: GymDay["kind"];
  /** Strength: the exercises, done for the group's sets and reps. Otherwise: the steps. */
  moves: string[];
}

const UPPER_A: Session = { kind: "strength", title: "Upper body, day A", detail: "Chest press, row, shoulder press, lat pulldown and a plank.", minutes: 50, moves: ["Chest press, dumbbells or machine", "Seated cable row", "Shoulder press", "Lat pulldown", "Plank, 20 to 40 seconds"] };
const LOWER_A: Session = { kind: "strength", title: "Lower body, day A", detail: "Goblet squat, Romanian deadlift, walking lunges and calf raises.", minutes: 50, moves: ["Goblet squat", "Romanian deadlift with dumbbells", "Walking lunge", "Calf raise", "Side plank, 20 to 30 seconds a side"] };
const UPPER_B: Session = { kind: "strength", title: "Upper body, day B", detail: "Incline press, one-arm row, lateral raise, assisted pull-up and arms.", minutes: 50, moves: ["Incline dumbbell press", "One-arm dumbbell row", "Lateral raise", "Assisted pull-up", "Biceps curl, then triceps pushdown"] };
const LOWER_B: Session = { kind: "strength", title: "Lower body, day B", detail: "Leg press, split squat, hip thrust and leg curl.", minutes: 50, moves: ["Leg press", "Split squat", "Hip thrust", "Leg curl", "Dead bug for the core"] };
const FULL_A: Session = { kind: "strength", title: "Full body, day A", detail: "Goblet squat, chest press, row, hip hinge and a plank.", minutes: 45, moves: ["Goblet squat or leg press", "Chest press, dumbbells or machine", "Seated cable row", "Romanian deadlift with light dumbbells", "Plank, 20 to 30 seconds"] };
const FULL_B: Session = { kind: "strength", title: "Full body, day B", detail: "Step-ups, lat pulldown, incline press, glute bridge and a loaded carry.", minutes: 45, moves: ["Step-up onto a low box", "Lat pulldown", "Incline dumbbell press", "Glute bridge", "Farmer's carry, 30 to 40 steps"] };
const FULL_C: Session = { kind: "strength", title: "Full body, day C", detail: "Leg press, one-arm row, shoulder press, leg curl and a side plank.", minutes: 45, moves: ["Leg press", "One-arm dumbbell row", "Shoulder press, seated", "Leg curl", "Side plank, 15 to 30 seconds a side"] };
const SENIOR_A: Session = { kind: "strength", title: "Strength and balance, day A", detail: "Sit-to-stands, seated chest press, seated row, heel raises and heel-to-toe walking.", minutes: 35, moves: ["Sit-to-stand from a chair", "Seated chest press, light", "Seated row, light", "Heel raises, holding a rail", "Heel-to-toe walk beside a wall, 10 steps"] };
const SENIOR_B: Session = { kind: "strength", title: "Strength and balance, day B", detail: "Light leg press, wall push-ups, band pulls, side leg raises and standing on one leg.", minutes: 35, moves: ["Leg press, light", "Wall push-up", "Band pull, elbows back", "Side leg raise, holding a chair", "Stand on one leg beside a counter, 10 to 20 seconds a side"] };

const cardio = (title: string, minutes: number, detail: string, moves: string[]): Session => ({ kind: "cardio", title, minutes, detail, moves });
const EASY_STEPS = ["Start slowly for five minutes.", "Settle at a pace where you can talk, but not sing.", "Keep your shoulders loose and your steps light.", "Slow right down for the last five minutes."];
const STEADY_35 = cardio("Steady cardio", 35, "Brisk incline walk, cycle or cross-trainer at a talking pace.", EASY_STEPS);
const STEADY_40 = cardio("Longer steady cardio", 40, "Cycle, swim, cross-trainer or a brisk walk at a talking pace.", EASY_STEPS);
const STEADY_30 = cardio("Easy cardio", 30, "Level walking, a stationary cycle or water exercise at a talking pace.", EASY_STEPS);
const INTERVALS = cardio("Intervals or a sport", 40, "Six one-minute efforts with two easy minutes between, or a game you enjoy.", [
  "Warm up for ten minutes, a little faster each minute.",
  "One minute hard but controlled, then two minutes easy. Six rounds.",
  "Stop early if your form or your breathing falls apart.",
  "Ten easy minutes to finish.",
]);
const REST: Session = { kind: "rest", title: "Rest day: stretch and reset", detail: "No lifting today. Fifteen easy minutes of mobility. Muscles rebuild on days like this.", minutes: 15, moves: ["Cat–cow on hands and knees, ten slow rounds.", "Hip circles and shoulder rolls.", "A gentle seated forward bend, knees soft.", "Lie down and let your breath slow."] };

/** Monday → Sunday. */
const WEEKS: Record<FitGroup, readonly Session[]> = {
  build: [UPPER_A, LOWER_A, STEADY_35, UPPER_B, LOWER_B, INTERVALS, REST],
  steady: [FULL_A, STEADY_40, FULL_B, REST, FULL_C, STEADY_40, REST],
  strong: [SENIOR_A, STEADY_30, SENIOR_B, STEADY_30, SENIOR_A, STEADY_30, REST],
};

/** Focus areas that swap hard intervals for steady cardio and keep the lifting moderate. */
const GENTLER: readonly CategoryId[] = ["bp", "thyroid", "inflammation", "fertility"];
export const gentler = (cats: readonly CategoryId[]) => cats.some((c) => GENTLER.includes(c));

export function dose(group: FitGroup, cats: readonly CategoryId[]): string {
  if (group === "strong") return "2 sets of 10 to 15, light to moderate";
  if (group === "steady" || gentler(cats)) return "2 to 3 sets of 8 to 12, with two or three reps left in you";
  return "3 sets of 6 to 12, with one to three reps left in you";
}

export interface FitPerson {
  age?: AgeBandId;
  approach: ApproachId;
  categories: readonly CategoryId[];
}

/** The evening training session for a weekday (0 = Monday). */
export function gymDay(p: FitPerson, weekday: number): GymDay {
  const group = fitGroup(p.age);
  const planned = WEEKS[group][weekday];
  const s = planned === INTERVALS && gentler(p.categories) ? STEADY_40 : planned;
  const after = [
    ...(p.categories.includes("sugar") && s.kind !== "rest" ? ["Walk slowly for ten minutes to finish. It suits your blood sugar focus."] : []),
    ...(p.approach !== "modern" && s.kind !== "rest" ? ["Close with a few quiet minutes in Shavasana."] : []),
  ];
  const steps =
    s.kind === "strength"
      ? [
          `Warm up for ${group === "build" ? "five to ten" : "ten"} minutes: easy cardio, then one light set of each lift.`,
          ...s.moves.map((m) => (/seconds|steps/.test(m) ? `${m}. Two rounds.` : `${m}: ${dose(group, p.categories)}.`)),
          "Breathe out as you lift, in as you lower. Never hold your breath.",
          ...after,
        ]
      : [...s.moves, ...after];
  return { kind: s.kind, title: s.title, detail: s.detail, minutes: s.minutes, steps };
}

/** Morning movement when Fitness/Gym is on: lighter, so it doesn't compete with the evening session. */
export function gymMorning(p: FitPerson, weekday: number): ExerciseDay {
  const { kind } = gymDay(p, weekday);
  if (kind === "strength") return { title: "Brisk walk, 25 minutes", detail: "A 25-minute brisk walk. Your strength session is this evening, so save your legs.", minutes: 25 };
  if (kind === "cardio") return { title: "Easy walk and loosen up", detail: "Fifteen easy minutes: a stroll, then hip and shoulder circles. Cardio is this evening.", minutes: 15 };
  return { title: "Unhurried walk", detail: "A relaxed 30-minute walk. It's a rest day from the gym, and easy movement helps stiff muscles.", minutes: 30 };
}

// ── The person's other focus areas ────────────────────────────────────────────
export interface FitWith {
  /** One line for the session card. */
  note: string;
  doThis: string;
  avoid: string;
}

/** In order of importance: the session card shows the first three. */
export const FIT_WITH: readonly (FitWith & { id: CategoryId })[] = [
  { id: "bp", note: "Blood pressure: breathe out on every lift, and skip today's session if your resting reading is 180/110 or more.", doThis: "Moderate weights, steady breathing, and brisk walking or cycling on most days. Wall sits fit in well.", avoid: "Holding your breath under load, one-rep-max attempts, and lifting at all with a resting reading of 180/110 or more. Call your doctor for that reading." },
  { id: "sugar", note: "Blood sugar: on insulin or a sulfonylurea such as glimepiride? Check before you train, and eat 15 to 30 g of carbs first if you're under 90 mg/dL.", doThis: "Lift first, then do your cardio: it makes low sugar less likely. Keep glucose tablets or a small juice in your gym bag.", avoid: "Training on an empty stomach if your medicine can cause low sugar. Don't train above 250 mg/dL with ketones. With diabetic eye disease, ask your doctor before heavy lifting." },
  { id: "thyroid", note: "Thyroid: while your levels are still being corrected, keep every session easy.", doThis: "Start with walking and light weights, and add more once your TSH is settled and your energy is back.", avoid: "Hard training with an untreated overactive thyroid or a racing heart. Fat-burner pills and energy drinks too." },
  { id: "inflammation", note: "Aches and joints: skip the lift that loads a hot or swollen joint today.", doThis: "Low-impact choices: cycle, swim, cross-trainer, machines and a shorter range of movement on stiff days.", avoid: "Jumping, running on hard ground and deep loaded squats while a joint is swollen or painful." },
  { id: "fertility", note: "Fertility: moderate training suits this focus. If you could be pregnant, check with your doctor before heavy lifting.", doThis: "Three or four moderate sessions a week, with proper rest days and enough food.", avoid: "Exhausting daily training on too little food. For men: steroids and testosterone, which can stop sperm production, and frequent long saunas or hot tubs." },
  { id: "cholesterol", note: "Cholesterol: on a statin? Severe or unusual muscle pain isn't normal gym soreness. Tell your doctor.", doThis: "Pair the lifting with at least 150 minutes of brisk cardio a week.", avoid: "Treating a workout as a licence for fried food. Don't stop a statin on your own because of sore muscles." },
  { id: "hormonal", note: "Hormones: eat enough to match your training. A missed period is a signal, not a badge.", doThis: "Two or three strength sessions a week, steady cardio, and a regular bedtime.", avoid: "Hard training with crash dieting. Missed periods for three months need a doctor's visit." },
  { id: "gut", note: "Gut: leave two to three hours after a full meal before you train.", doThis: "A small, plain snack before training, and water in sips.", avoid: "Fried, very spicy or very high-fibre food just before a session, and hard running with a full stomach." },
  { id: "hair", note: "Hair: eat enough. Crash diets can trigger shedding.", doThis: "Meet your protein and iron needs. In a 12-week trial of healthy men, creatine made no difference to hair.", avoid: "Crash diets and anabolic steroids. Hair loss is a listed side effect of steroids." },
];

// ── By age ────────────────────────────────────────────────────────────────────
export interface FitItem {
  icon: string;
  name: string;
  why: string;
}

export interface FitAge {
  label: string;
  summary: string;
  recommended: readonly FitItem[];
  avoid: readonly FitItem[];
}

export const FIT_AGE: Record<FitGroup, FitAge> = {
  build: {
    label: "18 to 39",
    summary: "Four lifting days, each muscle trained twice a week, one steady cardio day and one harder one. New to the gym? Do two of the four lifting days for the first month.",
    recommended: [
      { icon: "🏋️", name: "Compound lifts", why: "Squat, hinge, press, pull and row. They train the most muscle for your time." },
      { icon: "📈", name: "Slow, steady progress", why: "When every set reaches the top of its rep range with good form, add the smallest weight you can." },
      { icon: "🚴", name: "Cardio twice a week", why: "One steady session and one with short, hard efforts." },
    ],
    avoid: [
      { icon: "🎯", name: "Testing your one-rep max often", why: "It adds strain and little progress. Work in sets of 6 to 12 instead." },
      { icon: "📱", name: "Copying advanced routines", why: "Six-day splits and high-volume challenges suit people with years of training behind them." },
    ],
  },
  steady: {
    label: "40 to 59",
    summary: "Three full-body lifting days with rest between them, two steady cardio days, and a longer warm-up.",
    recommended: [
      { icon: "🏋️", name: "Full body, three times a week", why: "Muscle and bone fade slowly from midlife. Regular lifting pushes back." },
      { icon: "🔥", name: "A ten-minute warm-up", why: "Easy cardio, then a light set of each lift before the working sets." },
      { icon: "🚶", name: "Steady cardio", why: "Brisk incline walking, cycling or swimming, at a pace where you can talk." },
    ],
    avoid: [
      { icon: "🦘", name: "Lots of jumping when you're out of practice", why: "Box jumps and burpees are hard on tendons. Use step-ups and the cross-trainer first." },
      { icon: "⚡", name: "Going from nothing to everything", why: "Weekend-only hard sessions are a common way to get hurt. Spread it out." },
    ],
  },
  strong: {
    label: "60 and over",
    summary: "Three light-to-moderate strength and balance days and three easy cardio days. The goal is to stay strong, steady and independent.",
    recommended: [
      { icon: "🪑", name: "Sit-to-stands and leg press", why: "Strong legs make stairs and chairs easier." },
      { icon: "⚖️", name: "Balance practice, three days a week", why: "Heel-to-toe walking and standing on one leg, always beside something to hold." },
      { icon: "🎛️", name: "Machines and bands", why: "They guide the movement and are easy to stop safely." },
    ],
    avoid: [
      { icon: "🏋️", name: "Heavy overhead or floor lifts without a trainer", why: "Use a seated press and a light hip hinge until someone has checked your form." },
      { icon: "🔄", name: "Loaded twisting and deep forward bends", why: "Best skipped altogether with osteoporosis. Keep your back long and turn with your feet." },
      { icon: "💫", name: "Jumping up quickly from the floor", why: "It can make you dizzy, more so on blood-pressure tablets. Sit, pause, then stand." },
    ],
  },
};

export const FIT_AVOID_ALL: readonly FitItem[] = [
  { icon: "😤", name: "Holding your breath while you strain", why: "It sends blood pressure up sharply. Breathe out on the effort." },
  { icon: "🩹", name: "Training through sharp or joint pain", why: "Muscle burn is fine. A sharp, stabbing or joint pain means stop." },
  { icon: "🤒", name: "Hard sessions with a fever or chest infection", why: "Rest until you're well, then restart at about half your usual effort." },
  { icon: "💊", name: "Steroids, fat burners and mystery pre-workouts", why: "Steroids can harm the heart, liver and fertility. Many powders hide very large caffeine doses." },
];

export const FIT_AUDIENCE: Partial<Record<AudienceId, FitItem>> = {
  women: { icon: "🌸", name: "For women", why: "Lifting won't make you bulky by accident, and it matters more for bone after menopause. If you're pregnant or gave birth recently, or you leak when you jump or lift, get advice from your doctor or a pelvic-floor physiotherapist first." },
  men: { icon: "🧔", name: "For men", why: "Pick the weight you can control through the full movement, not the one your neighbour lifts. If you get chest pain or unusual breathlessness with effort, have your heart checked before you train hard." },
};

// ── Soreness after a workout ─────────────────────────────────────────────────
export const SORE_INTRO =
  "That sweet pain a day or two later is called delayed-onset muscle soreness. It usually starts 12 to 24 hours after training, peaks at one to three days and fades within a week. It comes from new or harder work. You don't need it to make progress.";

export const SORE_SCALE: readonly { label: string; range: string; action: string; tone: "good" | "watch" | "high" }[] = [
  { label: "Mild", range: "1–3 of 10", action: "Train as planned. It usually eases once you're warm.", tone: "good" },
  { label: "Moderate", range: "4–6 of 10", action: "Train other muscles, or halve the weight and sets.", tone: "watch" },
  { label: "Strong", range: "7–10 of 10", action: "No lifting for that muscle. Walk gently and wait until it settles.", tone: "high" },
];

export const SORE_HELPS: readonly (FitItem & { verdict: "helps" | "some" | "little" })[] = [
  { icon: "🚶", name: "Easy movement", verdict: "helps", why: "Ten to twenty minutes of walking or slow cycling loosens things up. The relief is real, though short-lived." },
  { icon: "💆", name: "Massage", verdict: "helps", why: "It came out best for soreness in a large 2018 review of recovery methods. A warm sesame-oil self-massage (abhyanga) is a pleasant home version. Press lightly." },
  { icon: "😴", name: "Seven to nine hours of sleep", verdict: "helps", why: "Most of your repair happens here. Protect it on lifting days above all." },
  { icon: "🍛", name: "Enough protein and carbs", verdict: "some", why: "Food won't switch soreness off, but it gives muscles what they need to rebuild." },
  { icon: "🧊", name: "Cold water, heat or compression", verdict: "some", why: "Cold water and compression helped a little in the same review. A warm bath is fine if you like it. Regular ice baths straight after lifting may slow muscle gain, so save them for very sore days." },
  { icon: "🤸", name: "Stretching", verdict: "little", why: "Good for mobility, but a Cochrane review found it takes only about one to four points out of 100 off soreness." },
  { icon: "💊", name: "Painkillers", verdict: "little", why: "Don't make ibuprofen or diclofenac a gym habit. They can upset the stomach, kidneys and blood pressure. High daily doses reduced muscle gain in one trial of young adults." },
];

export const SORE_PREVENT: readonly string[] = [
  "Raise weight or sets a little at a time, by no more than about a tenth a week.",
  "New exercise? Start with one or two easy sets. The second time always hurts less.",
  "Lower the weight slowly and under control, but don't add lots of slow lowering sets all at once.",
  "Leave about 48 hours before you train the same muscle hard again.",
];

export const SORE_FLAGS: readonly string[] = [
  "Dark, tea- or cola-coloured urine, with severe muscle pain, swelling or weakness. This can be rhabdomyolysis: go to hospital the same day.",
  "Chest pain, fainting, or breathlessness that doesn't settle with rest: stop and call emergency services.",
  "A sharp pain, a pop, or a joint that swells or won't take your weight.",
  "One calf that is swollen, warm and painful.",
  "Soreness that is no better after a week.",
];

// ── Food and drink around training ───────────────────────────────────────────
export interface FuelItem {
  text: string;
  /** Omit for every diet. */
  diets?: DietId[];
}
export interface FuelSlot {
  icon: string;
  when: string;
  why: string;
  drink: readonly FuelItem[];
  eat: readonly FuelItem[];
}

const DAIRY: DietId[] = ["vegetarian", "non-vegetarian"];
const NONVEG: DietId[] = ["non-vegetarian"];
const VEGAN: DietId[] = ["vegan"];

export const FUEL: readonly FuelSlot[] = [
  {
    icon: "⏰",
    when: "60 to 90 minutes before",
    why: "Easy carbs with a little protein. Keep fat, fibre and spice low so it sits well.",
    drink: [{ text: "A glass or two of water" }, { text: "Black coffee, for morning or midday training only. Before an evening session it can cost you sleep" }],
    eat: [{ text: "A banana with a few peanuts" }, { text: "Poha, idli or a slice of toast" }, { text: "Curd with fruit", diets: DAIRY }, { text: "Soy yoghurt with fruit", diets: VEGAN }],
  },
  {
    icon: "🏋️",
    when: "During",
    why: "Water is enough for sessions under an hour.",
    drink: [{ text: "Water in small sips, as thirst asks" }, { text: "Over an hour, or very hot? Nimbu pani with a pinch of salt and a little sugar (plain water if you're watching your BP)" }],
    eat: [{ text: "Nothing needed" }],
  },
  {
    icon: "🔁",
    when: "Within two hours after",
    why: "Aim for 20 to 40 g of protein plus some carbs. Dinner does this job well.",
    drink: [{ text: "Water until your urine is pale yellow" }, { text: "Milk, or thin buttermilk", diets: DAIRY }, { text: "Soy milk", diets: VEGAN }, { text: "Tender coconut water now and then (not with kidney disease)" }],
    eat: [
      { text: "100 to 150 g of paneer with roti and sabzi", diets: DAIRY },
      { text: "50 g of dry soya chunks, cooked, with rice and dal" },
      { text: "Three eggs with roti", diets: NONVEG },
      { text: "100 to 150 g of chicken or fish with rice", diets: NONVEG },
      { text: "Thick tofu bhurji with a katori of dal", diets: ["vegetarian", "vegan"] },
    ],
  },
  {
    icon: "🌙",
    when: "Later that evening",
    why: "Keep it light and get to bed on time.",
    drink: [{ text: "A cup of warm milk or golden milk", diets: DAIRY }, { text: "A cup of warm soy milk", diets: VEGAN }, { text: "No alcohol after training. It gets in the way of sleep and muscle repair" }],
    eat: [{ text: "Only if dinner was early or small: a handful of roasted chana" }],
  },
];

export const FUEL_NOTES: readonly string[] = [
  "Protein through the day: about 1.2 to 2 g per kg of body weight, split over three or four meals. For 60 kg that's 72 to 120 g. Today's plate uses the lower end as its guide.",
  "Whey or plant protein powder is a convenience, not a must. One scoop has about 20 to 25 g. Pick a brand with third-party testing.",
  "Creatine monohydrate, 3 to 5 g a day, is the best-supported gym supplement. It's optional.",
  "Kidney disease? Ask your doctor before you raise your protein or take creatine.",
];

export const FIT_SAFETY: readonly string[] = [
  "Check with your doctor first if you have heart disease, diabetes, kidney disease or uncontrolled blood pressure, if you're pregnant, or if you get chest pain or dizziness with effort.",
  "Ask a trainer to check your form on squats, hinges and presses in your first weeks.",
  "Missed a day? Carry on with the next one. Don't cram two sessions together.",
];

export const FIT_SOURCES: readonly { label: string; url: string }[] = [
  { label: "WHO: physical activity recommendations by age", url: "https://www.who.int/initiatives/behealthy/physical-activity" },
  { label: "American College of Sports Medicine: resistance training guidelines, 2026 update", url: "https://acsm.org/resistance-training-guidelines-update-2026/" },
  { label: "American Heart Association: resistance exercise training, 2023 update", url: "https://professional.heart.org/en/guidelines-statements/resistance-exercise-training-in-individuals-with-and-without-cardiovascularcir0000000000001189" },
  { label: "Cooper Institute: hypertension and weight training", url: "https://www.cooperinstitute.org/blog/hypertension-and-weight-training-secrets-for-success" },
  { label: "American Diabetes Association: physical activity and diabetes, position statement", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6908414/" },
  { label: "Mayo Clinic: diabetes and exercise, when to check your blood sugar", url: "https://www.mayoclinic.org/diseases-conditions/diabetes/in-depth/diabetes-and-exercise/art-20045697" },
  { label: "Dupuy et al. 2018: recovery techniques after exercise, a meta-analysis", url: "https://www.frontiersin.org/articles/10.3389/fphys.2018.00403/full" },
  { label: "Cochrane review: stretching and muscle soreness", url: "https://www.cochrane.org/evidence/CD004577_stretching-prevent-or-reduce-muscle-soreness-after-exercise" },
  { label: "Ibuprofen and muscle gain, randomised trial, 2018", url: "https://pubmed.ncbi.nlm.nih.gov/28834248/" },
  { label: "CDC: signs and symptoms of rhabdomyolysis", url: "https://www.cdc.gov/niosh/rhabdo/signs-symptoms/" },
  { label: "International Society of Sports Nutrition: protein and exercise", url: "https://pubmed.ncbi.nlm.nih.gov/28642676/" },
  { label: "Creatine and hair loss, 12-week randomised trial, 2025", url: "https://pubmed.ncbi.nlm.nih.gov/40265319/" },
  { label: "NHS: anabolic steroid misuse", url: "https://www.nhs.uk/conditions/anabolic-steroid-misuse/" },
];
