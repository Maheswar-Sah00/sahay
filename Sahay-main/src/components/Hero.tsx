import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Lightbulb } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import heroIllustration from "@/assets/hero-illustration.png";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="flex flex-col items-center px-6 pt-6 pb-8">
      {/* Hero Image Card */}
      <div className="relative w-full max-w-sm mb-8">
        {/* PRO TIP Badge */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-md">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-semibold text-foreground">{t("hero.proTip")}</span>
        </div>

        {/* Image container */}
        <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-lg">
          <img
            src={heroIllustration}
            alt={t("hero.heroImageAlt")}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Content */}
      <div className="text-center max-w-sm">
        <h1 className="text-3xl font-bold text-foreground leading-tight mb-3">
          {t("hero.classroom")}{" "}
          <span className="text-primary underline decoration-primary decoration-2 underline-offset-4">
            {t("hero.companion")}
          </span>
        </h1>

        <p className="text-muted-foreground text-base mb-6">
          {t("hero.subtext")}
        </p>

        {/* Privacy Badge */}
        <div className="inline-flex items-center gap-2 bg-secondary/60 rounded-full px-4 py-2 mb-8">
          <Shield className="w-4 h-4 text-emerald-500" />
          <span className="text-sm text-muted-foreground">
            {t("hero.privacy")}
          </span>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="w-full max-w-sm space-y-3">
        <Link to="/auth?mode=signup" className="block w-full">
          <Button
            size="lg"
            className="w-full h-14 text-base font-semibold rounded-2xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
          >
            {t("common.signUp")}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>

        <Link to="/auth?mode=login" className="block w-full text-center">
          <span className="text-primary font-medium hover:underline">
            {t("hero.alreadyAccount")}
          </span>
        </Link>
      </div>
    </section>
  );
}
