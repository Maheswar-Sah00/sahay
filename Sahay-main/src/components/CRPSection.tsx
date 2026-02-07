import { Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function CRPSection() {
  const { t } = useLanguage();

  const seeList = [
    t("crpSection.seeList.0"),
    t("crpSection.seeList.1"),
    t("crpSection.seeList.2"),
  ];

  const neverSeeList = [
    t("crpSection.neverSeeList.0"),
    t("crpSection.neverSeeList.1"),
    t("crpSection.neverSeeList.2"),
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-4 text-center">
          {t("crpSection.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-12 text-lg">
          {t("crpSection.subtitle")}
        </p>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* What CRPs See */}
          <div className="p-6 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="w-5 h-5 text-accent" />
              <h3 className="font-medium text-foreground">{t("crpSection.whatYouSee")}</h3>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {seeList.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* What CRPs DON'T See */}
          <div className="p-6 rounded-xl bg-muted/50 border border-border">
            <div className="flex items-center gap-2 mb-4">
              <EyeOff className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-medium text-foreground">{t("crpSection.whatYouNeverSee")}</h3>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {neverSeeList.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-2 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-secondary border border-border text-center">
          <p className="text-foreground">
            {t("crpSection.footer1")} <span className="font-medium">{t("crpSection.footerInspectors")}</span>{" "}
            {t("crpSection.footerTo")} <span className="font-medium">{t("crpSection.footerDesigners")}</span>.
          </p>
        </div>
      </div>
    </section>
  );
}
