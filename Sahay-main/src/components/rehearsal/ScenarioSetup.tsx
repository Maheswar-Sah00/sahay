import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Lightbulb } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ScenarioSetupProps {
  onStart: (scenario: {
    challenge: string;
    grade: string;
    subject: string;
    context?: string;
  }) => void;
  isLoading: boolean;
}

const GRADES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const SUBJECT_KEYS = ["Mathematics", "Science", "English", "Hindi", "Social Studies", "Environmental Studies", "Computer Science"];

export const ScenarioSetup = ({ onStart, isLoading }: ScenarioSetupProps) => {
  const { t } = useLanguage();
  const [challenge, setChallenge] = useState("");
  const [grade, setGrade] = useState("6");
  const [subject, setSubject] = useState("Mathematics");
  const [context, setContext] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge.trim()) return;
    onStart({ challenge: challenge.trim(), grade, subject, context: context.trim() || undefined });
  };

  const useExample = (example: string) => {
    setChallenge(example);
  };

  // Get translated examples
  const exampleScenarios = [
    t("rehearsal.examples.scenario1"),
    t("rehearsal.examples.scenario2"),
    t("rehearsal.examples.scenario3"),
    t("rehearsal.examples.scenario4"),
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground mb-2">
          {t("rehearsal.title")}
        </h1>
        <p className="text-muted-foreground">
          {t("rehearsal.subtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="challenge" className="text-sm font-medium">
                {t("rehearsal.whatChallenge")}
              </Label>
              <Textarea
                id="challenge"
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                placeholder={t("rehearsal.challengePlaceholder")}
                className="mt-2 min-h-[120px] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="grade" className="text-sm font-medium">{t("classDialog.grade")}</Label>
                <Select value={grade} onValueChange={setGrade}>
                  <SelectTrigger id="grade" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map((g) => (
                      <SelectItem key={g} value={g}>{t("classCard.grade")} {g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="subject" className="text-sm font-medium">{t("classDialog.subject")}</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger id="subject" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECT_KEYS.map((s) => (
                      <SelectItem key={s} value={s}>{t(`subjects.${s}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="context" className="text-sm font-medium">
                {t("rehearsal.additionalContext")} <span className="text-muted-foreground">({t("rehearsal.optional")})</span>
              </Label>
              <Textarea
                id="context"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder={t("rehearsal.contextPlaceholder")}
                className="mt-2 min-h-[60px] resize-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-secondary/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-foreground">{t("rehearsal.tryExample")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {exampleScenarios.map((example, i) => (
              <button
                key={i}
                type="button"
                onClick={() => useExample(example)}
                className="text-xs text-left px-3 py-2 bg-background border border-border rounded-lg hover:bg-muted transition-colors"
              >
                {example.length > 60 ? example.substring(0, 60) + "..." : example}
              </button>
            ))}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!challenge.trim() || isLoading}
        >
          {isLoading ? (
            t("rehearsal.settingUp")
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              {t("rehearsal.startSession")}
            </>
          )}
        </Button>
      </form>
    </div>
  );
};
