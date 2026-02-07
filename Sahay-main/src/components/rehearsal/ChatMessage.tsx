import { cn } from "@/lib/utils";
import { User, AlertTriangle } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";

export interface ChatMessageProps {
  role: "teacher" | "student" | "coach" | "scene";
  content: string;
  persona?: string;
  action?: string;
  emotionalState?: string;
  feedbackType?: "too_direct" | "good" | "needs_work";
}

const personaAvatars: Record<string, string> = {
  disruptive: "😤",
  confused: "😕",
  silent: "😶",
  eager: "🙋",
  distracted: "😴",
};

const getPersonaType = (persona?: string): string => {
  if (!persona) return "confused";
  const lower = persona.toLowerCase();
  if (lower.includes("disruptive")) return "disruptive";
  if (lower.includes("confused")) return "confused";
  if (lower.includes("silent")) return "silent";
  if (lower.includes("eager")) return "eager";
  if (lower.includes("distracted")) return "distracted";
  return "confused";
};

export const ChatMessage = ({ 
  role, 
  content, 
  persona, 
  action, 
  emotionalState,
  feedbackType 
}: ChatMessageProps) => {
  if (role === "scene") {
    return null; // Scene descriptions are now in the scenario brief
  }

  if (role === "teacher") {
    return (
      <div className="flex flex-col items-end mb-4">
        {/* Feedback badge */}
        {feedbackType && (
          <div className="flex items-center gap-2 mb-1">
            {feedbackType === "too_direct" && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3" />
                TOO DIRECT
              </span>
            )}
            <span className="text-xs text-muted-foreground">You</span>
          </div>
        )}
        
        <div className="flex items-end gap-2 max-w-[85%]">
          <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3 shadow-sm overflow-hidden">
            <p className="text-sm leading-relaxed break-words">{content}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 border-2 border-primary/20">
            <User className="w-5 h-5 text-primary" />
          </div>
        </div>
      </div>
    );
  }

  if (role === "coach") {
    return null; // Coach messages are handled by CoachFeedbackCard
  }

  // Student message - extract name from persona (e.g., "Ravi the disruptive student" -> "Ravi")
  const personaType = getPersonaType(persona);
  const studentName = persona?.split(" ")[0] || "Student";
  const fullText = [action ? `*${action}*` : "", content].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col items-start mb-4">
      {/* Student name prominently displayed */}
      <div className="flex items-center gap-2 mb-1.5 ml-12">
        <span className="text-sm font-semibold text-foreground">{studentName}</span>
        {emotionalState && (
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {emotionalState}
          </span>
        )}
      </div>
      
      <div className="flex items-end gap-2 max-w-[85%]">
        {/* Avatar with persona indicator */}
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-lg border-2 border-amber-200">
            {personaAvatars[personaType] || "👤"}
          </div>
          {personaType === "disruptive" && (
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-destructive rounded-full flex items-center justify-center">
              <span className="text-[8px] text-white">!</span>
            </div>
          )}
        </div>
        
        {/* Speech bubble */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm overflow-hidden">
          {action && (
            <p className="text-xs text-muted-foreground italic mb-1 break-words">*{action}*</p>
          )}
          {content ? (
            <p className="text-sm text-foreground leading-relaxed break-words">{content}</p>
          ) : (
            <p className="text-xs text-muted-foreground italic">*remains silent*</p>
          )}
        </div>
        
        {/* TTS button */}
        {(content || action) && (
          <SpeakButton text={fullText} size="sm" variant="ghost" className="h-6 w-6 p-0 flex-shrink-0" />
        )}
      </div>
    </div>
  );
};
