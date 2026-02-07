import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, MessageCircle, Hand, ClipboardList, Loader2, Sparkles, Mic, MicOff, Users, Volume2, Brain, WifiOff, RotateCcw, BookOpen, Lightbulb, Eye, CheckCircle, HelpCircle, Play, Send, ChevronDown } from "lucide-react";
import { ClassData } from "@/pages/Dashboard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useInterventionHistory } from "@/hooks/useInterventionHistory";
import { useOfflineCache } from "@/hooks/useOfflineCache";
import { useCommunityPlaybook, CommunityScript } from "@/hooks/useCommunityPlaybook";
import { InterventionFeedback } from "@/components/InterventionFeedback";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { CommunityPlaybook } from "@/components/CommunityPlaybook";
import { ShareSuccessPrompt } from "@/components/ShareSuccessPrompt";
import { SpeakButton } from "@/components/SpeakButton";
import { useLanguage } from "@/contexts/LanguageContext";

type InterventionMode = "management" | "pedagogy";

interface InterventionPanelProps {
  selectedClass: ClassData | null;
  reusedIntervention?: {
    situation: string;
    say: string;
    do: string;
    task: string;
  } | null;
  onReusedInterventionClear?: () => void;
}

// Quick scenario chips for the intervention mode
const QUICK_SCENARIOS = [
  { key: "classTooLoud", label: "Class too loud", icon: Volume2 },
  { key: "studentArgument", label: "Student argument", icon: Users },
  { key: "offTask", label: "Off-task", icon: Brain },
  { key: "safetyIssue", label: "Safety Issue", icon: AlertCircle },
  { key: "refusalToWork", label: "Refusal to work", icon: Hand },
  { key: "profanity", label: "Use of profanity", icon: MessageCircle },
];

const PEDAGOGY_SCENARIOS = [
  { key: "explainBorrowing", label: "Explain borrowing", icon: HelpCircle },
  { key: "mixedAbility", label: "Mixed ability", icon: Users },
  { key: "abstractConcept", label: "Abstract concept", icon: Lightbulb },
];

const InterventionPanel = ({
  selectedClass,
  reusedIntervention,
  onReusedInterventionClear
}: InterventionPanelProps) => {
  const [situation, setSituation] = useState("");
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<InterventionMode>("management");
  const [currentIntervention, setCurrentIntervention] = useState<{
    say?: string;
    do?: string;
    task?: string;
    explain?: string;
    visual?: string;
    activity?: string;
    check?: string;
  } | null>(null);
  const [currentInterventionId, setCurrentInterventionId] = useState<string | null>(null);
  const [isOfflineResult, setIsOfflineResult] = useState(false);
  const [isReusedResult, setIsReusedResult] = useState(false);
  const [isCommunityResult, setIsCommunityResult] = useState(false);
  const [showSharePrompt, setShowSharePrompt] = useState(false);
  const [currentSituation, setCurrentSituation] = useState("");
  const { t, language } = useLanguage();

  const { saveIntervention, rateIntervention } = useInterventionHistory();
  const { isOnline, localCache, findCached } = useOfflineCache();
  const {
    communityScripts,
    isLoading: communityLoading,
    findCommunityScripts,
    contributeScript,
    useScript,
    clearScripts
  } = useCommunityPlaybook();

  // Handle reused intervention from history
  useEffect(() => {
    if (reusedIntervention) {
      setSituation(reusedIntervention.situation);
      setCurrentIntervention({
        say: reusedIntervention.say,
        do: reusedIntervention.do,
        task: reusedIntervention.task,
      });
      setIsReusedResult(true);
      setCurrentInterventionId(null);
      setIsOfflineResult(false);
      onReusedInterventionClear?.();
    }
  }, [reusedIntervention, onReusedInterventionClear]);

  const lastVoiceChunkRef = useRef<string>("");

  const handleVoiceTranscript = (text: string) => {
    const t = text.trim();
    if (!t) return;
    if (t === lastVoiceChunkRef.current) return;

    lastVoiceChunkRef.current = t;
    setSituation((prev) => {
      const p = prev.trim();
      return p ? `${p} ${t}` : t;
    });
  };

  const { isConnecting, isRecording, latestPartial, startRecording, flushAndStop } =
    useVoiceInput(handleVoiceTranscript, language);

  const handleVoiceButtonClick = async () => {
    if (isRecording) {
      await flushAndStop(latestPartial);
      return;
    }
    await startRecording();
  };

  const handleChipSelect = (chipKey: string, chipLabel: string) => {
    if (selectedChip === chipKey) {
      setSelectedChip(null);
      setSituation("");
    } else {
      setSelectedChip(chipKey);
      setSituation(chipLabel);
    }
  };

  const handleGenerateIntervention = async () => {
    const situationText = situation.trim() || (selectedChip ? QUICK_SCENARIOS.find(s => s.key === selectedChip)?.label : "");

    if (!selectedClass || !situationText) {
      toast.error(t("intervention.describeSituation"));
      return;
    }

    setIsLoading(true);
    setIsOfflineResult(false);
    setIsCommunityResult(false);
    setShowSharePrompt(false);
    setCurrentInterventionId(null);
    setCurrentSituation(situationText);
    clearScripts();

    // Try offline cache first if not online
    if (!isOnline) {
      const cached = findCached(situationText, selectedClass.grade, selectedClass.subject);
      if (cached) {
        setCurrentIntervention({
          say: cached.say_script,
          do: cached.do_action,
          task: cached.task_activity,
        });
        setIsOfflineResult(true);
        setIsLoading(false);
        toast.info(t("offline.usingCached"));
        return;
      } else {
        toast.error(t("offline.noCached"));
        setIsLoading(false);
        return;
      }
    }

    // Fetch community scripts in parallel
    if (mode === "management") {
      findCommunityScripts(situationText, selectedClass.grade, selectedClass.subject);
    }

    try {
      const { data, error } = await supabase.functions.invoke("generate-intervention", {
        body: {
          situation: situationText,
          grade: selectedClass.grade,
          subject: selectedClass.subject,
          className: selectedClass.class_name,
          mode,
          language,
        },
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (mode === "pedagogy") {
        setCurrentIntervention({
          explain: data.explain,
          visual: data.visual,
          activity: data.activity,
          check: data.check,
        });
      } else {
        setCurrentIntervention({
          say: data.say,
          do: data.do,
          task: data.task,
        });
        saveIntervention({
          classId: selectedClass.id,
          situation: situationText,
          say: data.say,
          do: data.do,
          task: data.task,
        }).then((id) => {
          if (id) setCurrentInterventionId(id);
        });
      }
    } catch (error) {
      console.error("Error generating intervention:", error);
      toast.error(error instanceof Error ? error.message : "Failed to generate intervention");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseCommunityScript = (script: CommunityScript) => {
    setCurrentIntervention({
      say: script.say_script,
      do: script.do_action,
      task: script.task_activity,
    });
    setIsCommunityResult(true);
    setCurrentSituation(script.situation_pattern);
    useScript(script.id);
    clearScripts();
  };

  const handleDismiss = () => {
    setCurrentIntervention(null);
    setCurrentInterventionId(null);
    setIsOfflineResult(false);
    setIsReusedResult(false);
    setIsCommunityResult(false);
    setShowSharePrompt(false);
    setSituation("");
    setSelectedChip(null);
    setCurrentSituation("");
    clearScripts();
  };

  const handleRateIntervention = async (worked: boolean) => {
    if (!currentInterventionId) return false;
    const success = await rateIntervention(currentInterventionId, worked);
    if (success && worked && !isCommunityResult) {
      setShowSharePrompt(true);
    }
    return success;
  };

  const handleShareToCommunity = async () => {
    if (!currentIntervention?.say || !selectedClass) return false;
    const scriptId = await contributeScript(
      currentSituation,
      currentIntervention.say,
      currentIntervention.do || "",
      currentIntervention.task || "",
      selectedClass.grade,
      selectedClass.subject
    );
    if (scriptId) {
      toast.success(t("community.sharedSuccess"));
      return true;
    }
    return false;
  };

  // Empty state - no class selected
  if (!selectedClass) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-4">
          <AlertCircle className="w-10 h-10 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-foreground mb-2 text-lg">{t("intervention.selectClass")}</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {t("intervention.selectClassDesc")}
        </p>
      </div>
    );
  }

  // Results view - showing intervention
  if (currentIntervention) {
    return (
      <div className="flex-1 flex flex-col bg-background">
        {/* Header without timer */}
        <div className="px-5 pt-6 pb-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground mb-1">{t("intervention.active")}</h2>
          <p className="text-sm text-muted-foreground">
            {selectedClass.class_name} • {t("history.grade")} {selectedClass.grade}
          </p>
        </div>

        {/* Results Cards */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Management Mode Results */}
          {currentIntervention.say && (
            <>
              {/* SAY THIS - Blue */}
              <div className="bg-gradient-to-br from-blue-50 via-blue-50 to-blue-100/80 rounded-2xl p-5 border border-blue-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-sm">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-blue-800 font-bold text-sm uppercase tracking-wider">{t("intervention.sayThis")}</span>
                </div>
                <p className="text-foreground text-lg font-medium leading-relaxed mb-4">
                  "{currentIntervention.say}"
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.say || ""} variant="audio" />
                </div>
              </div>

              {/* DO THIS - Green */}
              <div className="bg-gradient-to-br from-emerald-50 via-emerald-50 to-emerald-100/80 rounded-2xl p-5 border border-emerald-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-sm">
                    <Hand className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-emerald-800 font-bold text-sm uppercase tracking-wider">{t("intervention.doThis")}</span>
                </div>
                <p className="text-foreground leading-relaxed mb-4">
                  {currentIntervention.do}
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.do || ""} variant="audio" />
                </div>
              </div>

              {/* GIVE THIS TASK - Purple */}
              <div className="bg-gradient-to-br from-violet-50 via-violet-50 to-violet-100/80 rounded-2xl p-5 border border-violet-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center shadow-sm">
                    <ClipboardList className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-violet-800 font-bold text-sm uppercase tracking-wider">{t("intervention.giveThisTask")}</span>
                </div>
                <p className="text-foreground leading-relaxed mb-4">
                  "{currentIntervention.task}"
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.task || ""} variant="audio" />
                </div>
              </div>
            </>
          )}

          {/* Pedagogy Mode Results */}
          {currentIntervention.explain && (
            <>
              <div className="bg-gradient-to-br from-blue-50 via-blue-50 to-blue-100/80 rounded-2xl p-5 border border-blue-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-sm">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-blue-800 font-bold text-sm uppercase tracking-wider">{t("intervention.explainLikeThis")}</span>
                </div>
                <p className="text-foreground text-lg leading-relaxed mb-4">
                  "{currentIntervention.explain}"
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.explain || ""} variant="audio" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 via-amber-50 to-amber-100/80 rounded-2xl p-5 border border-amber-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shadow-sm">
                    <Eye className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-amber-800 font-bold text-sm uppercase tracking-wider">{t("intervention.useThisVisual")}</span>
                </div>
                <p className="text-foreground leading-relaxed mb-4">
                  {currentIntervention.visual}
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.visual || ""} variant="audio" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 via-emerald-50 to-emerald-100/80 rounded-2xl p-5 border border-emerald-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-sm">
                    <Lightbulb className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-emerald-800 font-bold text-sm uppercase tracking-wider">{t("intervention.tryThisActivity")}</span>
                </div>
                <p className="text-foreground leading-relaxed mb-4">
                  {currentIntervention.activity}
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.activity || ""} variant="audio" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-violet-50 via-violet-50 to-violet-100/80 rounded-2xl p-5 border border-violet-200/60 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center shadow-sm">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-violet-800 font-bold text-sm uppercase tracking-wider">{t("intervention.checkUnderstanding")}</span>
                </div>
                <p className="text-foreground leading-relaxed mb-4">
                  {currentIntervention.check}
                </p>
                <div className="flex justify-end">
                  <SpeakButton text={currentIntervention.check || ""} variant="audio" />
                </div>
              </div>
            </>
          )}

          {/* Feedback */}
          {currentInterventionId && !isOfflineResult && !isReusedResult && !isCommunityResult && (
            <InterventionFeedback onRate={handleRateIntervention} />
          )}

          {showSharePrompt && (
            <ShareSuccessPrompt
              onShare={handleShareToCommunity}
              onDismiss={() => setShowSharePrompt(false)}
            />
          )}

          {/* Source indicators */}
          {isOfflineResult && (
            <div className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground">
              <WifiOff className="w-4 h-4" />
              <span>{t("intervention.source.offline")}</span>
            </div>
          )}

          {isReusedResult && (
            <div className="flex items-center justify-center gap-2 py-3 text-sm text-primary">
              <RotateCcw className="w-4 h-4" />
              <span>{t("intervention.source.reused")}</span>
            </div>
          )}

          {isCommunityResult && (
            <div className="flex items-center justify-center gap-2 py-3 text-sm text-accent">
              <Users className="w-4 h-4" />
              <span>{t("intervention.source.community")}</span>
            </div>
          )}
        </div>

        {/* Bottom action - Complete Intervention */}
        <div className="px-5 py-4 border-t border-border bg-background">
          <Button
            className="w-full h-14 rounded-2xl font-semibold text-base bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg"
            onClick={handleDismiss}
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            {t("intervention.complete")}
          </Button>
        </div>
      </div>
    );
  }

  // Input view - intervention mode
  return (
    <div className="flex-1 flex flex-col bg-background h-full relative">
      {/* Header with class info */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-semibold text-foreground">{t("intervention.title")}</h2>
          <OfflineIndicator isOnline={isOnline} cachedCount={localCache.length} />
        </div>
        <p className="text-sm text-muted-foreground">
          {selectedClass.class_name} • {t("history.grade")} {selectedClass.grade}
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="px-5 mb-4">
        <div className="flex rounded-xl bg-muted/50 p-1">
          <button
            type="button"
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${mode === "management"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
              }`}
            onClick={() => { setMode("management"); setSituation(""); setSelectedChip(null); }}
            disabled={isLoading || isRecording}
          >
            {t("intervention.management")}
          </button>
          <button
            type="button"
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${mode === "pedagogy"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
              }`}
            onClick={() => { setMode("pedagogy"); setSituation(""); setSelectedChip(null); }}
            disabled={isLoading || isRecording}
          >
            {t("intervention.pedagogy")}
          </button>
        </div>
      </div>

      {/* Main Crisis Button */}
      <div className="px-5 mb-6">
        <button
          type="button"
          onClick={handleGenerateIntervention}
          disabled={isLoading || (!situation.trim() && !selectedChip)}
          className={`w-full py-8 rounded-2xl font-bold text-xl transition-all shadow-lg ${isLoading
            ? "bg-amber-400 text-amber-900"
            : (!situation.trim() && !selectedChip)
              ? "bg-amber-100 text-amber-400 cursor-not-allowed"
              : "bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 hover:from-amber-500 hover:to-amber-600 active:scale-[0.98]"
            }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin" />
              Generating...
            </span>
          ) : (
            <span className="flex flex-col items-center gap-1">
              <span>{mode === "management" ? t("intervention.classSlipping") : t("intervention.getStrategies")}</span>
              <span className="text-sm font-normal opacity-80">{t("intervention.tapToAlert")}</span>
            </span>
          )}
        </button>
      </div>

      {/* What's happening section */}
      <div className="flex-1 overflow-y-auto px-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">{t("intervention.whatsHappening")}</h3>

        {/* Quick scenario chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(mode === "management" ? QUICK_SCENARIOS : PEDAGOGY_SCENARIOS).map((scenario) => {
            const label = t(`intervention.scenarios.${scenario.key}`);
            return (
              <button
                key={scenario.key}
                type="button"
                onClick={() => handleChipSelect(scenario.key, label)}
                disabled={isLoading || isRecording}
                className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all border ${selectedChip === scenario.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 text-foreground border-border hover:bg-muted hover:border-muted-foreground/20"
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Community Playbook */}
        {mode === "management" && (
          <CommunityPlaybook
            scripts={communityScripts}
            isLoading={communityLoading}
            onUseScript={handleUseCommunityScript}
          />
        )}
      </div>

      {/* Bottom input bar */}
      <div className="px-5 py-4 border-t border-border bg-background">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder={t("intervention.addDetails")}
              value={isRecording && latestPartial ? `${situation} ${latestPartial}`.trim() : situation}
              onChange={(e) => {
                setSituation(e.target.value);
                if (e.target.value) setSelectedChip(null);
              }}
              disabled={isLoading || isRecording}
              className="w-full h-12 px-4 pr-12 rounded-xl bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            {isRecording && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </div>

          {/* Mic button */}
          <button
            type="button"
            onClick={handleVoiceButtonClick}
            disabled={isConnecting || isLoading}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isRecording
              ? "bg-red-500 text-white"
              : "bg-muted/50 border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
          >
            {isConnecting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isRecording ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          {/* Send button */}
          <button
            type="button"
            onClick={handleGenerateIntervention}
            disabled={isLoading || (!situation.trim() && !selectedChip)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${(!situation.trim() && !selectedChip)
              ? "bg-muted/50 text-muted-foreground cursor-not-allowed"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
              }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterventionPanel;
