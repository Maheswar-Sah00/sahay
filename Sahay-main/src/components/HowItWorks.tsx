import { MessageCircle, Zap, CheckCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function HowItWorks() {
  const { t } = useLanguage();

  const icons = [MessageCircle, Zap, CheckCircle];

  const steps = [
    {
      icon: MessageCircle,
      title: t("howItWorks.steps.0.title"),
      description: t("howItWorks.steps.0.description"),
      example: t("howItWorks.steps.0.example"),
    },
    {
      icon: Zap,
      title: t("howItWorks.steps.1.title"),
      description: t("howItWorks.steps.1.description"),
      items: [
        t("howItWorks.steps.1.items.0"),
        t("howItWorks.steps.1.items.1"),
        t("howItWorks.steps.1.items.2"),
      ],
    },
    {
      icon: CheckCircle,
      title: t("howItWorks.steps.2.title"),
      description: t("howItWorks.steps.2.description"),
      note: t("howItWorks.steps.2.note"),
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-6 bg-card">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-serif text-3xl md:text-4xl text-foreground mb-4 text-center">
          {t("howItWorks.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-16 text-lg">
          {t("howItWorks.subtitle")}
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <div key={i} className="relative">
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-full w-full h-px bg-border -translate-x-1/2 z-0" />
              )}

              <div className="relative z-10 bg-background p-6 rounded-2xl border border-border h-full">
                {/* Step number */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-accent" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">
                    {t("howItWorks.step")} {i + 1}
                  </span>
                </div>

                <h3 className="font-serif text-xl text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {step.description}
                </p>

                {step.example && (
                  <p className="text-sm italic text-muted-foreground bg-muted p-3 rounded-lg">
                    {step.example}
                  </p>
                )}

                {step.items && (
                  <ul className="space-y-2">
                    {step.items.map((item, j) => (
                      <li key={j} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {step.note && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {step.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
