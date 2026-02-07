import { useLanguage } from "@/contexts/LanguageContext";

export function Problem() {
  const { t } = useLanguage();

  return (
    <section className="py-20 px-6 bg-card">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-8 text-center">
          {t("problem.title1")}
          <br />
          <span className="text-muted-foreground">{t("problem.title2")}</span>
        </h2>

        <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
          <p>{t("problem.para1")}</p>
          <p>{t("problem.para2")}</p>
          <p>{t("problem.para3")}</p>
          <p className="text-foreground font-medium">{t("problem.para4")}</p>
        </div>

        <div className="mt-12 p-6 rounded-xl bg-secondary border border-border">
          <p className="text-center text-foreground font-medium">
            {t("problem.boxTitle")}<br />
            <span className="text-muted-foreground">{t("problem.boxSubtitle")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
