import { X, Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Difference() {
  const { t, language } = useLanguage();

  // Get arrays from translations
  const notThisList = [
    t("difference.notList.0"),
    t("difference.notList.1"),
    t("difference.notList.2"),
    t("difference.notList.3"),
  ];

  const thisIs = [
    t("difference.isList.0"),
    t("difference.isList.1"),
    t("difference.isList.2"),
    t("difference.isList.3"),
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-12 text-center">
          {t("difference.title")}
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* What it's NOT */}
          <div className="p-8 rounded-2xl bg-muted/50 border border-border">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-6">
              {t("difference.notThis")}
            </h3>
            <ul className="space-y-4">
              {notThisList.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <X className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* What it IS */}
          <div className="p-8 rounded-2xl bg-primary text-primary-foreground">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-primary-foreground/70 mb-6">
              {t("difference.thisIs")}
            </h3>
            <ul className="space-y-4">
              {thisIs.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-12 text-center text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("difference.footer")} <span className="text-foreground font-medium">{t("difference.footerBold")}</span>{t("difference.footerEnd")}
        </p>
      </div>
    </section>
  );
}
