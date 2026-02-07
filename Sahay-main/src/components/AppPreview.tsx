import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export function AppPreview() {
  const [showResponse, setShowResponse] = useState(false);
  const { t } = useLanguage();

  return (
    <section className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-4 text-center">
          {t("appPreview.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-16 text-lg">
          {t("appPreview.subtitle")}
        </p>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Trigger Screen */}
          <div className="relative">
            <div className="text-sm font-medium text-muted-foreground mb-3 text-center">
              {t("appPreview.whenSlipping")}
            </div>
            <div className="bg-foreground rounded-3xl p-4 shadow-lifted">
              <div className="bg-background rounded-2xl aspect-[9/16] max-h-[500px] flex flex-col items-center justify-center p-8">
                <Button
                  variant="crisis"
                  size="crisis"
                  className="w-full max-w-xs mb-6"
                  onClick={() => setShowResponse(true)}
                >
                  {t("appPreview.classSlipping")}
                </Button>
                <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                  <Mic className="w-5 h-5" />
                  <span className="text-sm">{t("appPreview.orSpeak")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Response Screen */}
          <div className="relative">
            <div className="text-sm font-medium text-muted-foreground mb-3 text-center">
              {t("appPreview.instantResponse")}
            </div>
            <div className="bg-foreground rounded-3xl p-4 shadow-lifted">
              <div className="bg-background rounded-2xl aspect-[9/16] max-h-[500px] flex flex-col p-6 overflow-hidden">
                {showResponse ? (
                  <div className="flex flex-col gap-4 animate-fade-in h-full">
                    {/* SAY THIS */}
                    <div className="card-say rounded-xl p-5 flex-1">
                      <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">
                        {t("appPreview.sayThis")}
                      </div>
                      <p className="text-lg font-medium leading-snug">
                        {t("appPreview.sayExample")}
                      </p>
                    </div>

                    {/* DO THIS */}
                    <div className="card-do rounded-xl p-5 flex-1">
                      <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">
                        {t("appPreview.doThis")}
                      </div>
                      <p className="text-lg font-medium leading-snug">
                        {t("appPreview.doExample")}
                      </p>
                    </div>

                    {/* GIVE THIS */}
                    <div className="card-give rounded-xl p-5 flex-1">
                      <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">
                        {t("appPreview.giveThisTask")}
                      </div>
                      <p className="text-lg font-medium leading-snug">
                        {t("appPreview.taskExample")}
                      </p>
                    </div>

                    <p className="text-xs text-center text-muted-foreground mt-2">
                      {t("appPreview.autoDismiss")}
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-muted-foreground text-center">
                      {t("appPreview.tapToSee")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {!showResponse && (
          <p className="text-center text-sm text-muted-foreground mt-8">
            {t("appPreview.tapToSee")}
          </p>
        )}
      </div>
    </section>
  );
}
