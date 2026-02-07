import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ClassData } from "@/pages/Dashboard";
import { useLanguage } from "@/contexts/LanguageContext";

interface ClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingClass: ClassData | null;
  onSave: () => void;
  onClose: () => void;
}

const GRADES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const SUBJECT_KEYS = [
  "Mathematics",
  "Science",
  "English",
  "Hindi",
  "Social Studies",
  "Environmental Studies",
  "Computer Science",
  "Physical Education",
  "Art",
  "Other",
];

const ClassDialog = ({
  open,
  onOpenChange,
  editingClass,
  onSave,
  onClose,
}: ClassDialogProps) => {
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [studentCount, setStudentCount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (editingClass) {
      setClassName(editingClass.class_name);
      setGrade(editingClass.grade);
      setSubject(editingClass.subject);
      setStudentCount(editingClass.student_count?.toString() || "");
      setNotes(editingClass.notes || "");
    } else {
      resetForm();
    }
  }, [editingClass, open]);

  const resetForm = () => {
    setClassName("");
    setGrade("");
    setSubject("");
    setStudentCount("");
    setNotes("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!className || !grade || !subject) {
      toast({
        title: t("classDialog.missingFields"),
        description: t("classDialog.fillRequired"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Not authenticated");
      }

      const classData = {
        class_name: className,
        grade,
        subject,
        student_count: studentCount ? parseInt(studentCount) : null,
        notes: notes || null,
        teacher_id: user.id,
      };

      if (editingClass) {
        const { error } = await supabase
          .from("classes")
          .update(classData)
          .eq("id", editingClass.id);
        if (error) throw error;
        toast({
          title: t("classDialog.classUpdated"),
          description: t("classDialog.classSaved"),
        });
      } else {
        const { error } = await supabase.from("classes").insert(classData);
        if (error) throw error;
        toast({
          title: t("classDialog.classAdded"),
          description: t("classDialog.classCreated"),
        });
      }

      onSave();
      resetForm();
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingClass ? t("classDialog.editClass") : t("classDialog.addNewClass")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="className">{t("classDialog.className")} *</Label>
            <Input
              id="className"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder={t("classDialog.classNamePlaceholder")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grade">{t("classDialog.grade")} *</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger>
                  <SelectValue placeholder={t("classDialog.selectGrade")} />
                </SelectTrigger>
                <SelectContent>
                  {GRADES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {t("classCard.grade")} {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">{t("classDialog.subject")} *</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger>
                  <SelectValue placeholder={t("classDialog.selectSubject")} />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECT_KEYS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {t(`subjects.${s}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="studentCount">{t("classDialog.numberOfStudents")}</Label>
            <Input
              id="studentCount"
              type="number"
              value={studentCount}
              onChange={(e) => setStudentCount(e.target.value)}
              placeholder={t("classDialog.studentCountPlaceholder")}
              min="1"
              max="200"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">{t("classDialog.notes")}</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("classDialog.notesPlaceholder")}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? t("common.saving") : editingClass ? t("classDialog.update") : t("classDialog.addClass")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ClassDialog;
