import { Mic, Wifi, Globe, Smartphone } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function DesignedFor() {
  const { t } = useLanguage();

  const icons = [Mic, Wifi, Globe, Smartphone];

  const features = [
    {
      icon: Mic,
      title: t("designedFor.features.0.title"),
      description: t("designedFor.features.0.description"),
    },
    {
      icon: Wifi,
      title: t("designedFor.features.1.title"),
      description: t("designedFor.features.1.description"),
    },
    {
      icon: Globe,
      title: t("designedFor.features.2.title"),
      description: t("designedFor.features.2.description"),
    },
    {
      icon: Smartphone,
      title: t("designedFor.features.3.title"),
      description: t("designedFor.features.3.description"),
    },
  ];

  return (
    <section className="py-20 px-6 bg-card">
      <div className="max-w-4xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-4 text-center">
          {t("designedFor.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-12 text-lg">
          {t("designedFor.subtitle")}
        </p>

        <div className="grid sm:grid-cols-2 gap-6">
          {features.map((feature, i) => (
            <div
              key={i}
              className="flex items-start gap-4 p-6 rounded-xl bg-background border border-border"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <feature.icon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-medium text-foreground mb-1">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
