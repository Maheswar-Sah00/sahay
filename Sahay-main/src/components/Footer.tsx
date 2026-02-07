import { useLanguage } from "@/contexts/LanguageContext";

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="py-4 text-center border-t border-border/30">
      <p className="text-xs text-muted-foreground">
        © 2026 Sahay. {t("footer.copyright")}
      </p>
    </footer>
  );
}
