import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2, User as UserIcon } from "lucide-react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import ClassCard from "@/components/ClassCard";
import ClassDialog from "@/components/ClassDialog";
import InterventionPanel from "@/components/InterventionPanel";
import { InterventionHistory } from "@/components/InterventionHistory";
import { useCRPData } from "@/hooks/useCRPData";
import { AppShell } from "@/components/AppShell";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePatternPrediction } from "@/hooks/usePatternPrediction";
import { HeadsUpAlert } from "@/components/HeadsUpAlert";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { ProfileDropdown } from "@/components/ProfileDropdown";

export interface ClassData {
  id: string;
  class_name: string;
  grade: string;
  subject: string;
  student_count: number | null;
  notes: string | null;
}

type TabType = "classes" | "history" | "rehearse";

const Dashboard = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassData | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null);
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") === "history" ? "history" : "classes";
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab as TabType);
  const [reusedIntervention, setReusedIntervention] = useState<{
    situation: string;
    say: string;
    do: string;
    task: string;
  } | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isCRP } = useCRPData();
  const isMobile = useIsMobile();
  const { alert: patternAlert, dismissAlert } = usePatternPrediction();
  const { t } = useLanguage();

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t("dashboard.goodMorning");
    if (hour < 17) return t("dashboard.goodAfternoon");
    return t("dashboard.goodEvening");
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      } else {
        // Get user name from metadata
        const fullName = session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0] ||
          t("auth.teacher");
        setUserName(fullName);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      } else {
        const fullName = session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0] ||
          t("auth.teacher");
        setUserName(fullName);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchClasses();
    }
  }, [user]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "history") {
      setActiveTab("history");
    } else {
      setActiveTab("classes");
    }
  }, [searchParams]);

  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "new-class") {
      setDialogOpen(true);
      // Clean up the URL
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("action");
      navigate({
        pathname: "/dashboard",
        search: newParams.toString(),
      }, { replace: true });
    }
  }, [searchParams, navigate]);

  useEffect(() => {
    const handleOpenProfile = () => {
      // Find the trigger button and click it to open the dropdown
      const trigger = document.getElementById('profile-dropdown-trigger');
      if (trigger) {
        trigger.click();
      }
    };

    window.addEventListener('open-profile-dropdown', handleOpenProfile);
    return () => window.removeEventListener('open-profile-dropdown', handleOpenProfile);
  }, []);

  const fetchClasses = async () => {
    try {
      const { data, error } = await supabase
        .from("classes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setClasses(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching classes",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const handleEdit = (classData: ClassData) => {
    setEditingClass(classData);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("classes").delete().eq("id", id);
      if (error) throw error;
      setClasses(classes.filter((c) => c.id !== id));
      if (selectedClass?.id === id) {
        setSelectedClass(null);
      }
      toast({
        title: t("dashboard.classDeleted"),
        description: t("dashboard.classDeletedDesc"),
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSave = () => {
    fetchClasses();
    setDialogOpen(false);
    setEditingClass(null);
  };

  const handleReuseIntervention = (intervention: {
    situation: string;
    say: string;
    do: string;
    task: string;
  }) => {
    setReusedIntervention(intervention);
    setActiveTab("classes");
    if (!selectedClass && classes.length > 0) {
      setSelectedClass(classes[0]);
    }
  };

  const handleGetHelp = (classData: ClassData) => {
    setSelectedClass(classData);
  };

  if (loading) {
    return (
      <AppShell>
        <div className="min-h-screen flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{t("dashboard.loadingClasses")}</p>
        </div>
      </AppShell>
    );
  }

  const tabs: { id: TabType; label: string }[] = [
    { id: "classes", label: t("dashboard.classes") },
    { id: "history", label: t("dashboard.history") },
    { id: "rehearse", label: t("dashboard.rehearse") },
  ];

  return (
    <AppShell hideNav={selectedClass !== null}>
      <div className="min-h-screen bg-slate-50/50 pb-24">
        {/* Header with greeting - Hide when class is selected */}
        {!selectedClass && (
          <header className="px-6 pt-8 pb-6 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-slate-500 text-sm font-medium">{getGreeting()}, {userName}</p>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t("dashboard.myClasses")}</h1>
              </div>

              {/* Profile avatar with dropdown for logout and language */}
              <div className="bg-blue-100/50 p-1.5 rounded-full">
                <ProfileDropdown
                  userName={userName}
                  userEmail={user?.email || ""}
                  onSignOut={handleSignOut}
                  triggerId="profile-dropdown-trigger"
                />
              </div>
            </div>

            {/* Tab Pills - Centered */}
            <div className="flex justify-center w-full mt-6">
              <div className="bg-slate-100/80 rounded-full p-1.5 inline-flex shadow-sm">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if (tab.id === "rehearse") {
                        navigate("/rehearsal");
                      } else {
                        setActiveTab(tab.id);
                      }
                    }}
                    className={cn(
                      "px-6 py-2.5 text-sm font-semibold rounded-full transition-all duration-300",
                      activeTab === tab.id
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </header>
        )}

        {/* Show Intervention Panel when a class is selected, otherwise show main content */}
        {selectedClass && activeTab === "classes" ? (
          <div className="flex-1 flex flex-col h-[100dvh]">
            {/* Back button to class list */}
            <div className="px-5 py-3 border-b border-border bg-white sticky top-0 z-20">
              <button
                onClick={() => setSelectedClass(null)}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                ← {t("dashboard.backToClasses")}
              </button>
            </div>
            <InterventionPanel
              selectedClass={selectedClass}
              reusedIntervention={reusedIntervention}
              onReusedInterventionClear={() => setReusedIntervention(null)}
            />
          </div>
        ) : (
          <main className="px-6 mt-4">
            {/* Heads Up Predictive Alert */}
            {patternAlert && (
              <div className="mb-6">
                <HeadsUpAlert
                  message={patternAlert.message}
                  confidence={patternAlert.confidence}
                  preventiveScript={patternAlert.preventiveScript}
                  occurrences={patternAlert.context.occurrences}
                  onDismiss={dismissAlert}
                />
              </div>
            )}

            {/* Classes Tab */}
            {activeTab === "classes" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {classes.map((classData) => (
                  <ClassCard
                    key={classData.id}
                    classData={classData}
                    isSelected={selectedClass?.id === classData.id}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onSelect={handleGetHelp}
                  />
                ))}

                {/* New Class Card */}
                <button
                  onClick={() => setDialogOpen(true)}
                  className="group relative rounded-[2.5rem] p-6 flex flex-col items-center justify-center min-h-[280px] border-2 border-dashed border-slate-200 hover:border-primary/30 hover:bg-slate-50 transition-all gap-4"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-50 group-hover:bg-white border-2 border-dashed border-slate-200 group-hover:border-primary/30 flex items-center justify-center transition-all">
                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-primary transition-colors" />
                  </div>
                  <span className="text-base font-semibold text-slate-500 group-hover:text-primary transition-colors">
                    {t("dashboard.newClass")}
                  </span>
                </button>
              </div>
            )}

            {/* History Tab */}
            {activeTab === "history" && (
              <InterventionHistory onReuse={handleReuseIntervention} />
            )}
          </main>
        )}
      </div>

      <ClassDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingClass={editingClass}
        onSave={handleSave}
        onClose={() => {
          setDialogOpen(false);
          setEditingClass(null);
        }}
      />
    </AppShell>
  );
};

export default Dashboard;
