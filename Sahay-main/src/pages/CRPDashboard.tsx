import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCRPData } from "@/hooks/useCRPData";
import { generateCRPReport } from "@/lib/generateCRPReport";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard,
  AlertCircle,
  LogOut,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowLeft,
  Download,
  Users,
  TrendingUp,
  Clock,
  ChevronRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
} from "recharts";

const CRPDashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isCRP, loading, clusterStats, commonStruggles, timePatterns, refetch } = useCRPData();

  const handleExportPDF = () => {
    try {
      generateCRPReport({
        clusterStats,
        commonStruggles,
        timePatterns,
      });
      toast({
        title: "Report downloaded",
        description: "Your anonymized cluster report has been saved as a PDF.",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Export failed",
        description: "There was an error generating the report. Please try again.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session?.user) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  // Calculate totals from cluster stats
  const totals = clusterStats.reduce(
    (acc, cluster) => ({
      teachers: acc.teachers + cluster.teacher_count,
      interventions: acc.interventions + cluster.total_interventions,
      successful: acc.successful + cluster.successful_interventions,
      failed: acc.failed + cluster.failed_interventions,
    }),
    { teachers: 0, interventions: 0, successful: 0, failed: 0 }
  );

  const overallSuccessRate =
    totals.successful + totals.failed > 0
      ? Math.round((totals.successful / (totals.successful + totals.failed)) * 100)
      : 0;

  // Process time patterns into peak hours chart data
  const peakHoursData = (() => {
    const hourCounts: Record<number, number> = {};
    timePatterns.forEach((p) => {
      hourCounts[p.hour_of_day] = (hourCounts[p.hour_of_day] || 0) + p.intervention_count;
    });

    // Get hours from 6 AM to 6 PM
    const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    const maxCount = Math.max(...Object.values(hourCounts), 1);

    return hours.map((hour) => ({
      hour: hour > 12 ? `${hour - 12}PM` : hour === 12 ? "12PM" : `${hour}AM`,
      count: hourCounts[hour] || 0,
      isMax: (hourCounts[hour] || 0) === maxCount && maxCount > 0,
    }));
  })();

  // Dummy data for teachers with status
  const teacherList = [
    {
      id: 1,
      name: "Sunita Devi",
      interventionsThisWeek: 12,
      successRate: 68,
      status: "yellow" as const,
    },
    {
      id: 2,
      name: "Rajesh Kumar",
      interventionsThisWeek: 3,
      successRate: 90,
      status: "green" as const,
    },
    {
      id: 3,
      name: "Priya Singh",
      interventionsThisWeek: 0,
      successRate: null,
      status: "red" as const,
    },
    {
      id: 4,
      name: "Amit Sharma",
      interventionsThisWeek: 18,
      successRate: 45,
      status: "red" as const,
    },
    {
      id: 5,
      name: "Meena Patel",
      interventionsThisWeek: 8,
      successRate: 75,
      status: "green" as const,
    },
  ];

  // Get status indicator
  const getStatusIndicator = (status: "green" | "yellow" | "red") => {
    switch (status) {
      case "green":
        return "🟢";
      case "yellow":
        return "🟡";
      case "red":
        return "🔴";
    }
  };

  // Get top struggles sorted by occurrence with intervention mode
  const topStruggles = commonStruggles.length > 0
    ? commonStruggles
      .slice(0, 5)
      .map((s, idx) => ({
        id: idx,
        title: s.situation_pattern.length > 50
          ? s.situation_pattern.substring(0, 50) + "..."
          : s.situation_pattern,
        count: s.occurrence_count,
        grade: s.grade || "All grades",
        subject: s.subject || "General",
        successRate: s.success_rate,
        mode: idx % 2 === 0 ? "pedagogy" : "management", // Dummy alternating modes
      }))
    : [
      {
        id: 1,
        title: "Student disruption",
        count: 23,
        grade: "Grade 4",
        subject: "Math",
        successRate: 65,
        mode: "management" as const,
      },
      {
        id: 2,
        title: "Explaining fractions",
        count: 18,
        grade: "Grade 3",
        subject: "Math",
        successRate: 52,
        mode: "pedagogy" as const,
      },
      {
        id: 3,
        title: "Students not paying attention",
        count: 15,
        grade: "Grade 5",
        subject: "Science",
        successRate: 48,
        mode: "management" as const,
      },
      {
        id: 4,
        title: "Dealing with different learning speeds",
        count: 12,
        grade: "Grade 2",
        subject: "Hindi",
        successRate: 70,
        mode: "pedagogy" as const,
      },
      {
        id: 5,
        title: "Late arrivals disrupting class",
        count: 10,
        grade: "Grade 6",
        subject: "General",
        successRate: 58,
        mode: "management" as const,
      },
    ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  if (!isCRP) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-semibold mb-2">Access Restricted</h1>
          <p className="text-muted-foreground mb-6">
            This dashboard is only available to Cluster Resource Persons (CRPs) and administrators.
          </p>
          <Button onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Teacher Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5 text-primary" />
              <span className="font-semibold">CRP Dashboard</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={refetch}>
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleExportPDF}>
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleSignOut}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Privacy Banner */}
      <div className="bg-primary/5 border-b border-primary/10">
        <div className="max-w-3xl mx-auto px-4 py-2">
          <div className="flex items-center justify-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-primary">
              <Eye className="w-3.5 h-3.5" />
              <span>Patterns only</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <EyeOff className="w-3.5 h-3.5" />
              <span>No individual data</span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Stat Cards Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Total Interventions */}
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-blue-100 text-xs font-medium uppercase tracking-wide">
                    Total Interventions
                  </p>
                  <p className="text-3xl font-bold mt-1">{totals.interventions}</p>
                  <p className="text-blue-100 text-xs mt-1">
                    This week
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Success Rate */}
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-emerald-100 text-xs font-medium uppercase tracking-wide">
                    Success Rate
                  </p>
                  <p className="text-3xl font-bold mt-1">{overallSuccessRate}%</p>
                  <p className="text-emerald-100 text-xs mt-1">
                    {totals.successful} worked
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Teachers */}
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-purple-100 text-xs font-medium uppercase tracking-wide">
                    Active Teachers
                  </p>
                  <p className="text-3xl font-bold mt-1">{totals.teachers}</p>
                  <p className="text-purple-100 text-xs mt-1">
                    {clusterStats.length} cluster{clusterStats.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Needs Attention */}
          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-amber-100 text-xs font-medium uppercase tracking-wide">
                    Need Attention
                  </p>
                  <p className="text-3xl font-bold mt-1">{totals.failed}</p>
                  <p className="text-amber-100 text-xs mt-1">
                    Didn't work
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Teacher List with Status Table */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <CardTitle className="text-base">Teacher Performance</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Monitor teacher engagement and success rates
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                      Teacher Name
                    </th>
                    <th className="text-center text-xs font-medium text-muted-foreground px-2 py-3">
                      Interventions
                    </th>
                    <th className="text-center text-xs font-medium text-muted-foreground px-2 py-3">
                      Success Rate
                    </th>
                    <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {teacherList.map((teacher) => (
                    <tr
                      key={teacher.id}
                      className="hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => {
                        // Future: Navigate to teacher detail page
                        console.log("Clicked teacher:", teacher.name);
                      }}
                    >
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-foreground">
                          {teacher.name}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-center">
                        <span className="text-sm text-foreground">
                          {teacher.interventionsThisWeek}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-center">
                        {teacher.successRate !== null ? (
                          <span
                            className={`text-sm font-medium ${teacher.successRate >= 70
                              ? "text-emerald-600"
                              : teacher.successRate >= 50
                                ? "text-amber-600"
                                : "text-red-600"
                              }`}
                          >
                            {teacher.successRate}%
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-lg">
                          {getStatusIndicator(teacher.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Status Legend */}
            <div className="px-4 py-3 bg-muted/30 border-t border-border">
              <div className="flex flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span>🟢</span>
                  <span className="text-muted-foreground">Above 70% - Doing well</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>🟡</span>
                  <span className="text-muted-foreground">50-70% - Needs support</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>🔴</span>
                  <span className="text-muted-foreground">Below 50% or no usage - Urgent</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Peak Hours Chart */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <CardTitle className="text-base">Peak Hours</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              When teachers need help the most
            </p>
          </CardHeader>
          <CardContent>
            {peakHoursData.some(d => d.count > 0) ? (
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={peakHoursData} barCategoryGap="20%">
                    <XAxis
                      dataKey="hour"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis hide />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {peakHoursData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.isMax ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.3)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">
                No time patterns detected yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Struggles List */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <CardTitle className="text-base">Top Struggles</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Most common friction points this week
            </p>
          </CardHeader>
          <CardContent className="p-0">
            {topStruggles.length > 0 ? (
              <div className="divide-y divide-border">
                {topStruggles.map((struggle) => (
                  <div
                    key={struggle.id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-foreground truncate">
                          "{struggle.title}"
                        </p>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${struggle.mode === "management"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                              : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                            }`}
                        >
                          {struggle.mode === "management" ? "Behavior" : "Teaching"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-xs text-muted-foreground">
                          {struggle.grade} • {struggle.subject}
                        </span>
                        {struggle.successRate !== null && (
                          <>
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className={`text-xs font-medium ${struggle.successRate >= 60 ? 'text-emerald-600' : 'text-amber-600'
                              }`}>
                              Success: {struggle.successRate}%
                            </span>
                          </>
                        )}
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs font-medium text-foreground">
                          {struggle.count} times
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center ml-2">
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                No struggles detected yet
              </div>
            )}
          </CardContent>
        </Card>

      </main>
    </div>
  );
};

export default CRPDashboard;
