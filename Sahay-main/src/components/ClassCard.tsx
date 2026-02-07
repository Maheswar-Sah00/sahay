import { Button } from "@/components/ui/button";
import { Edit2, Trash2, Users, BookOpen, Calculator, FlaskConical, Book, Map as MapIcon, Globe, Languages, Microscope, Baby, Music } from "lucide-react";
import { ClassData } from "@/pages/Dashboard";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface ClassCardProps {
  classData: ClassData;
  isSelected: boolean;
  onEdit: (classData: ClassData) => void;
  onDelete: (id: string) => void;
  onSelect: (classData: ClassData) => void;
}

// Subject to icon mapping
const subjectConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  "social studies": {
    icon: BookOpen,
    color: "text-slate-700",
    bg: "bg-slate-100"
  },
  mathematics: {
    icon: Calculator,
    color: "text-cyan-700",
    bg: "bg-cyan-50"
  },
  science: {
    icon: FlaskConical,
    color: "text-purple-700",
    bg: "bg-purple-100"
  },
  biology: {
    icon: Microscope,
    color: "text-green-700",
    bg: "bg-green-100"
  },
  chemistry: {
    icon: FlaskConical,
    color: "text-pink-700",
    bg: "bg-pink-100"
  },
  physics: {
    icon: BookOpen,
    color: "text-indigo-700",
    bg: "bg-indigo-100"
  },
  english: {
    icon: Book,
    color: "text-orange-700",
    bg: "bg-orange-100"
  },
  history: {
    icon: Globe,
    color: "text-emerald-700",
    bg: "bg-emerald-100"
  },
  geography: {
    icon: MapIcon,
    color: "text-blue-700",
    bg: "bg-blue-100"
  },
  hindi: {
    icon: Languages,
    color: "text-amber-700",
    bg: "bg-amber-100"
  },
  telugu: {
    icon: Languages,
    color: "text-rose-700",
    bg: "bg-rose-100"
  },
  default: {
    icon: Book,
    color: "text-slate-700",
    bg: "bg-slate-100"
  },
};

const ClassCard = ({ classData, isSelected, onEdit, onDelete, onSelect }: ClassCardProps) => {
  const { t } = useLanguage();

  const subjectKey = classData.subject?.toLowerCase() || "default";
  const config = subjectConfig[subjectKey] || subjectConfig.default;
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "relative rounded-[2.5rem] p-6 transition-all cursor-pointer group bg-white border border-border/10",
        "shadow-sm hover:shadow-lg hover:-translate-y-1",
        isSelected && "ring-2 ring-primary ring-offset-2"
      )}
      onClick={() => onSelect(classData)}
    >
      {/* Edit/Delete buttons - shown on hover or when selected */}
      <div className={cn(
        "absolute top-4 right-4 flex gap-2 transition-opacity z-10",
        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
      )}>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 bg-white/90 shadow-sm hover:bg-white hover:shadow-md rounded-full"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(classData);
          }}
        >
          <Edit2 className="w-4 h-4 text-muted-foreground" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 bg-white/90 shadow-sm hover:bg-white hover:shadow-md rounded-full text-destructive hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(classData.id);
          }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex flex-col items-center text-center gap-5 py-2">
        {/* Icon area - Centered Large Circle */}
        <div className={cn(
          "w-24 h-24 rounded-full flex items-center justify-center",
          config.bg
        )}>
          <Icon className={cn("w-10 h-10", config.color)} strokeWidth={2} />
        </div>

        {/* Class info */}
        <div className="space-y-1 w-full">
          <h3 className="font-bold text-slate-800 text-xl leading-snug">
            {classData.grade && <span className="mr-1.5">{classData.grade}</span>}
            {t(`subjects.${classData.subject}`) || classData.subject}
          </h3>

          {classData.class_name && classData.class_name !== `${classData.grade} ${classData.subject}` && (
            <p className="text-sm text-slate-500 truncate w-full px-2">
              {classData.class_name}
            </p>
          )}
        </div>

        {/* Student count */}
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
          <Users className="w-4 h-4 text-slate-400" />
          <span>{classData.student_count || 0} {t("classCard.students")}</span>
        </div>
      </div>
    </div>
  );
};

export default ClassCard;
