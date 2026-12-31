import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useState } from "react";
import { BreathingOrb } from "../components/BreathingOrb";
import { useLightBurst } from "../components/LightBurst";
import { StreakRing } from "../components/Rings";
import { Settings } from "../components/Icons";
import { TabBar, type TabId } from "../components/TabBar";
import { useToast } from "../components/Toast";
import { APP } from "../data/content";
import { guideById } from "../data/conditionGuides";
import { breathLogId, techniqueById, type TechniqueId } from "../data/breathwork";
import { withViewTransition } from "../lib/device";
import { currentStreak, lastSevenDays } from "../lib/insights";
import type { Resolved } from "../lib/plan";
import { formatMinutes } from "../lib/time";
import { useApp } from "../state/AppState";
import { BreathPlayer, type BreathLaunch } from "./BreathPlayer";
import { BreathingGuide } from "./BreathingGuide";
import { ExtrasScreen } from "./ExtrasScreen";
import { ConditionGuideScreen } from "./ConditionGuide";
import { FertilityGuide } from "./FertilityGuide";
import { FitnessGuide } from "./FitnessGuide";
import { GuidedMode } from "./GuidedMode";
import { InsightsScreen } from "./InsightsScreen";
import { NowScreen } from "./NowScreen";
import { RebuildScreen } from "./RebuildScreen";
import { SettingsSheet } from "./SettingsSheet";
import { TipsScreen } from "./TipsScreen";

export function MainShell() {
  const { profile, now, log, previewMinutes, setPreviewMinutes, complete, undo, phase } = useApp();
  const [tab, setTab] = useState<TabId>("now");
  const [settings, setSettings] = useState(false);
  const [guided, setGuided] = useState<Resolved | null>(null);
  const [breath, setBreath] = useState<{ launch: BreathLaunch; activity?: Resolved } | null>(null);
  /** Open guide: "fertility-tool" for the fertility guide, "fitness" for the training guide, or a condition guide id. */
  const [guide, setGuide] = useState<string | null>(null);
  const [rebuild, setRebuild] = useState(false);
  const burst = useLightBurst();
  const toast = useToast();
  const days = lastSevenDays(log, now);
  const streak = currentStreak(log, now);

  const closeSettings = useCallback(() => setSettings(false), []);
  const closeGuided = useCallback(() => setGuided(null), []);
  const closeRebuild = useCallback(() => setRebuild(false), []);
  const closeBreath = useCallback(() => setBreath(null), []);

  /** Breathing activities open their technique's interactive session; the rest use the guided timer. */
  const startActivity = (r: Resolved) => {
    const t = r.activity.technique && techniqueById(r.activity.technique);
    if (t) setBreath({ launch: { technique: t, skipSetup: true, minutes: r.minutes, eyebrow: r.eyebrow }, activity: r });
    else setGuided(r);
  };
  const openBreath = (id: TechniqueId) => {
    const t = techniqueById(id);
    if (t) setBreath({ launch: { technique: t } });
  };

  const openGuide = (id: string | null) => {
    withViewTransition(() => setGuide(id));
    window.scrollTo({ top: 0 });
  };

  const changeTab = (t: TabId) => {
    withViewTransition(() => {
      setTab(t);
      setGuide(null);
      setPreviewMinutes(null);
    });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <main id="app-main" className="screen main-screen">
        <header className="topbar">
          <BreathingOrb layoutId="orb" size={44} />
          <div className="topbar-right">
            <button type="button" className="streak-btn" onClick={() => changeTab("insights")} aria-label={`${streak}-day streak. Open insights.`}>
              <StreakRing days={days} streak={streak} size={46} stroke={4} />
            </button>
            <button type="button" className="icon-btn glass" onClick={() => setSettings(true)} aria-label="Settings" aria-haspopup="dialog">
              <Settings />
            </button>
          </div>
        </header>

        <div className="tab-view">
          {guide === "breathing" ? (
            <BreathingGuide onBack={() => openGuide(null)} onTry={openBreath} />
          ) : guide === "fertility-tool" ? (
            <FertilityGuide onBack={() => openGuide(null)} />
          ) : guide === "fitness" ? (
            <FitnessGuide onBack={() => openGuide(null)} />
          ) : guide && guideById(guide) ? (
            <ConditionGuideScreen guide={guideById(guide)!} onBack={() => openGuide(null)} />
          ) : (
            <>
              {tab === "now" && <NowScreen onStart={startActivity} onOpenGuide={openGuide} onBreathe={openBreath} onOpenRebuild={() => setRebuild(true)} />}
              {tab === "tips" && <TipsScreen onOpenGuide={openGuide} />}
              {tab === "insights" && <InsightsScreen />}
              {tab === "extras" && <ExtrasScreen />}
            </>
          )}
        </div>

        <footer className="site-credit">
          <p>{APP.credit}</p>
        </footer>
      </main>

      <TabBar tab={tab} onChange={changeTab} />

      <AnimatePresence>
        {previewMinutes !== null && (
          <motion.button
            type="button"
            className="preview-pill glass-strong"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            onClick={() => setPreviewMinutes(null)}
          >
            Previewing {formatMinutes(previewMinutes)} · <strong>Back to now</strong>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>{rebuild && <RebuildScreen onClose={closeRebuild} />}</AnimatePresence>

      <SettingsSheet open={settings} onClose={closeSettings} />

      <AnimatePresence>
        {breath && (
          <BreathPlayer
            key={breath.launch.technique.id}
            launch={breath.launch}
            categories={profile?.categories ?? []}
            onClose={closeBreath}
            onOpenGuide={
              breath.activity
                ? undefined
                : () => {
                    setBreath(null);
                    openGuide("breathing");
                  }
            }
            onComplete={(origin) => {
              const b = breath;
              const t = b.launch.technique;
              const mine = profile?.categories ?? [];
              const entry = b.activity
                ? complete(b.activity.activity.id, b.activity.activity.categories.length ? b.activity.matched : mine, b.activity.phase)
                : complete(breathLogId(t.id), mine.filter((c) => t.goodFor.includes(c)), phase.id);
              setBreath(null);
              if (origin) window.setTimeout(() => burst({ ...origin, mode: "rise" }), 60);
              toast(`Logged "${b.activity?.headline ?? t.name}". Beautifully done.`, { label: "Undo", onClick: () => undo(entry.id) });
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {guided && (
          <GuidedMode
            key={guided.activity.id}
            item={guided}
            onClose={closeGuided}
            onComplete={(origin) => {
              const g = guided;
              const entry = complete(g.activity.id, g.activity.categories.length ? g.matched : profile?.categories ?? [], g.phase);
              setGuided(null);
              if (origin) window.setTimeout(() => burst({ ...origin, mode: "rise" }), 60);
              toast(`Logged "${g.headline}". Beautifully done.`, { label: "Undo", onClick: () => undo(entry.id) });
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
