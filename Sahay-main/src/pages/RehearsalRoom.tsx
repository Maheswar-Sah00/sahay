import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

import { ScenarioSetup } from "@/components/rehearsal/ScenarioSetup";
import { RehearsalChat } from "@/components/rehearsal/RehearsalChat";
import { SessionSummary } from "@/components/rehearsal/SessionSummary";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface Scenario {
  challenge: string;
  grade: string;
  subject: string;
  context?: string;
}

interface Message {
  id: string;
  role: "teacher" | "student" | "coach" | "scene";
  content: string;
  persona?: string;
  action?: string;
  emotionalState?: string;
  coachFeedback?: {
    observation: string;
    impact: string;
    suggestion?: string;
  };
}

interface SessionSummaryData {
  overallAssessment: string;
  strengths: string[];
  growthAreas: string[];
  keyTakeaway: string;
  confidenceBoost: string;
}

type Stage = "setup" | "rehearsing" | "summary";

const RehearsalRoom = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const [stage, setStage] = useState<Stage>("setup");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResolved, setIsResolved] = useState(false);
  const [summary, setSummary] = useState<SessionSummaryData | null>(null);
  const [showEndConfirmation, setShowEndConfirmation] = useState(false);
  const generateId = () => Math.random().toString(36).substring(2, 9);

  const startSession = useCallback(async (newScenario: Scenario) => {
    setScenario(newScenario);
    setIsLoading(true);
    setMessages([]);
    setIsResolved(false);

    try {
      const { data, error } = await supabase.functions.invoke("classroom-rehearsal", {
        body: {
          scenario: newScenario,
          messages: [],
          action: "start",
          language,
        },
      });

      if (error) throw error;

      const newMessages: Message[] = [];

      // Add scene description as first message context
      if (data.sceneDescription) {
        newMessages.push({
          id: generateId(),
          role: "scene",
          content: data.sceneDescription,
        });
      }

      // Add student responses
      if (data.studentResponses) {
        for (const response of data.studentResponses) {
          newMessages.push({
            id: generateId(),
            role: "student",
            content: response.dialogue || "",
            persona: response.persona,
            action: response.action,
            emotionalState: response.emotionalState,
          });
        }
      }

      setMessages(newMessages);
      setStage("rehearsing");
    } catch (error: unknown) {
      console.error("Failed to start session:", error);
      const errorMessage = error instanceof Error && error.message?.includes("429") 
        ? t("rehearsal.rateLimitError")
        : t("rehearsal.startFailed");
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [language, t]);

  const sendMessage = useCallback(async (content: string) => {
    if (!scenario) return;

    const teacherMessage: Message = {
      id: generateId(),
      role: "teacher",
      content,
    };

    setMessages((prev) => [...prev, teacherMessage]);
    setIsLoading(true);

    try {
      // Build message history for API
      const apiMessages = [...messages, teacherMessage].map((m) => ({
        role: m.role,
        content: m.content,
        persona: m.persona,
      }));

      const { data, error } = await supabase.functions.invoke("classroom-rehearsal", {
        body: {
          scenario,
          messages: apiMessages,
          action: "respond",
          language,
        },
      });

      if (error) throw error;

      const newMessages: Message[] = [];

      // Add student responses
      if (data.studentResponses) {
        for (const response of data.studentResponses) {
          newMessages.push({
            id: generateId(),
            role: "student",
            content: response.dialogue || "",
            persona: response.persona,
            action: response.action,
            emotionalState: response.emotionalState,
          });
        }
      }

      // Add coach feedback to the last student message
      if (data.coachFeedback && newMessages.length > 0) {
        newMessages[newMessages.length - 1].coachFeedback = data.coachFeedback;
      }

      setMessages((prev) => [...prev, ...newMessages]);

      if (data.situationResolved) {
        setIsResolved(true);
      }
    } catch (error: unknown) {
      console.error("Failed to get response:", error);
      const errorMessage = error instanceof Error && error.message?.includes("429") 
        ? t("rehearsal.rateLimitError")
        : t("rehearsal.responseFailed");
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [scenario, messages, language, t]);

  const endSession = useCallback(async () => {
    if (!scenario || messages.length === 0) {
      setStage("setup");
      return;
    }

    setIsLoading(true);

    try {
      const apiMessages = messages.map((m) => ({
        role: m.role,
        content: m.content,
        persona: m.persona,
      }));

      const { data, error } = await supabase.functions.invoke("classroom-rehearsal", {
        body: {
          scenario,
          messages: apiMessages,
          action: "feedback",
          language,
        },
      });

      if (error) throw error;

      if (data.summary) {
        setSummary(data.summary);
        setStage("summary");
      } else {
        throw new Error("No summary received");
      }
    } catch (error: unknown) {
      console.error("Failed to get summary:", error);
      const errorMessage = error instanceof Error && error.message?.includes("429") 
        ? t("rehearsal.rateLimitError")
        : t("rehearsal.summaryFailed");
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [scenario, messages, language, t]);

  const resetSession = useCallback(() => {
    setStage("setup");
    setScenario(null);
    setMessages([]);
    setIsResolved(false);
    setSummary(null);
  }, []);

  // Dynamic title based on scenario
  const getSessionTitle = () => {
    if (!scenario) return t("rehearsal.title");
    // Extract a short title from the challenge
    const challenge = scenario.challenge;
    if (challenge.toLowerCase().includes("argument")) return t("rehearsal.deescalating");
    if (challenge.toLowerCase().includes("loud") || challenge.toLowerCase().includes("noise")) return t("rehearsal.managingNoise");
    if (challenge.toLowerCase().includes("distract")) return t("rehearsal.redirecting");
    return t("rehearsal.liveSimulation");
  };

  const handleEndClick = () => {
    if (stage === "rehearsing" && messages.length > 0) {
      setShowEndConfirmation(true);
    } else if (stage === "rehearsing") {
      navigate("/dashboard");
    } else {
      navigate("/dashboard");
    }
  };

  const confirmEndSession = () => {
    setShowEndConfirmation(false);
    endSession();
  };

  return (
    <>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-card sticky top-0 z-40 flex-shrink-0">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex items-center justify-between h-14">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleEndClick}
                  className="h-9 w-9"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="font-semibold text-foreground text-sm leading-tight">
                    {stage === "rehearsing" ? t("rehearsal.liveSimulation") : getSessionTitle()}
                  </h1>
                  {stage === "rehearsing" && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-xs text-muted-foreground">
                        {scenario?.subject ? t(`subjects.${scenario.subject}`) : ""}
                      </span>
                    </span>
                  )}
                </div>
              </div>
              
              {/* End Simulation Button */}
              {stage === "rehearsing" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEndClick}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <X className="w-4 h-4 mr-1.5" />
                  {t("rehearsal.endSimulation")}
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 py-4">
          {stage === "setup" && (
            <ScenarioSetup onStart={startSession} isLoading={isLoading} />
          )}

          {stage === "rehearsing" && scenario && (
            <div className="flex-1 flex flex-col min-h-0">
              <RehearsalChat
                scenario={scenario}
                messages={messages}
                isLoading={isLoading}
                isResolved={isResolved}
                onSendMessage={sendMessage}
                onEndSession={handleEndClick}
              />
            </div>
          )}

          {stage === "summary" && summary && (
            <SessionSummary
              summary={summary}
              onNewSession={resetSession}
              onBack={() => navigate("/dashboard")}
            />
          )}
        </main>
      </div>

      {/* End Confirmation Dialog */}
      <AlertDialog open={showEndConfirmation} onOpenChange={setShowEndConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("rehearsal.endConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("rehearsal.endConfirmDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("rehearsal.continueSession")}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmEndSession} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("rehearsal.endAndGetFeedback")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default RehearsalRoom;
