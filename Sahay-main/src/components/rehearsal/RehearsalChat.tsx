import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Send, Loader2, Mic, MicOff, Info } from "lucide-react";
import { ChatMessage, ChatMessageProps } from "./ChatMessage";
import { CoachFeedbackCard } from "./CoachFeedbackCard";
import { QuickActionChips } from "./QuickActionChips";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useLanguage } from "@/contexts/LanguageContext";

interface Message extends ChatMessageProps {
  id: string;
  coachFeedback?: {
    observation: string;
    impact: string;
    suggestion?: string;
  };
}

interface RehearsalChatProps {
  scenario: {
    challenge: string;
    grade: string;
    subject: string;
    context?: string;
  };
  messages: Message[];
  isLoading: boolean;
  isResolved: boolean;
  onSendMessage: (message: string) => void;
  onEndSession: () => void;
}

export const RehearsalChat = ({
  scenario,
  messages,
  isLoading,
  isResolved,
  onSendMessage,
  onEndSession,
}: RehearsalChatProps) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { language, t } = useLanguage();

  const handleVoiceTranscript = (text: string) => {
    setInput((prev) => (prev ? `${prev} ${text}` : text));
  };

  const { isConnecting, isRecording, latestPartial, startRecording, flushAndStop } =
    useVoiceInput(handleVoiceTranscript, language);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleQuickAction = (action: string) => {
    onSendMessage(action);
  };

  const handleVoiceButtonClick = () => {
    if (isRecording) {
      flushAndStop(latestPartial);
    } else {
      startRecording();
    }
  };

  // Calculate progress based on messages (rough estimate)
  const teacherMessages = messages.filter((m) => m.role === "teacher").length;
  const progress = Math.min((teacherMessages / 5) * 100, 100);

  return (
    <div className="flex flex-col h-full">
      {/* Progress bar */}
      <div className="h-1 bg-muted rounded-full overflow-hidden mb-4 flex-shrink-0">
        <div 
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Class info pill */}
      <div className="flex justify-center mb-4 flex-shrink-0">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full text-xs font-medium text-muted-foreground">
          {t("classCard.grade")} {scenario.grade} • {t(`subjects.${scenario.subject}`)}
        </span>
      </div>

      {/* Scenario Brief Card */}
      <div className="bg-card border border-border rounded-xl p-4 mb-4 flex-shrink-0">
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Info className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0 overflow-hidden">
            <h3 className="text-sm font-semibold text-foreground mb-1">
              {t("rehearsal.scenarioBrief")}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed break-words">
              {scenario.challenge}
              {scenario.context && (
                <span className="block mt-1 text-xs break-words">{scenario.context}</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-1 pb-4 min-h-0">
        {messages.map((message) => (
          <div key={message.id}>
            <ChatMessage {...message} />
            {message.coachFeedback && (
              <CoachFeedbackCard feedback={message.coachFeedback} />
            )}
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start mb-4 ml-12">
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
              <span className="text-sm text-muted-foreground">{t("rehearsal.studentsResponding")}</span>
            </div>
          </div>
        )}

        {isResolved && (
          <div className="flex justify-center my-6">
            <div className="bg-green-500/10 border border-green-500/30 text-green-700 px-4 py-2 rounded-full text-sm font-medium">
              ✓ {t("rehearsal.classroomCalm")}
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions & Input Area */}
      <div className="flex-shrink-0 border-t border-border pt-4 bg-background">
        <QuickActionChips 
          onSelect={handleQuickAction} 
          disabled={isLoading || isResolved}
          scenario={scenario}
        />
        
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          {/* Mic button */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-12 w-12 rounded-full border border-border flex-shrink-0"
            onClick={handleVoiceButtonClick}
            disabled={isConnecting || isLoading || isResolved}
          >
            {isConnecting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isRecording ? (
              <MicOff className="w-5 h-5 text-destructive" />
            ) : (
              <Mic className="w-5 h-5 text-muted-foreground" />
            )}
          </Button>

          {/* Text input */}
          <div className="flex-1 relative min-w-0">
            <input
              ref={inputRef}
              type="text"
              value={isRecording ? (latestPartial || input) : input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isResolved
                  ? t("rehearsal.sessionCompletePlaceholder")
                  : t("rehearsal.responsePlaceholder")
              }
              className="w-full h-12 px-4 rounded-full border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-50 truncate"
              disabled={isLoading || isResolved}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
          </div>

          {/* Send button */}
          <Button
            type="submit"
            size="icon"
            className="h-12 w-12 rounded-full flex-shrink-0"
            disabled={!input.trim() || isLoading || isResolved}
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
};
