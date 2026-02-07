import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommonStruggle } from "@/hooks/useCRPData";
import { AlertCircle, TrendingDown, TrendingUp } from "lucide-react";

interface CommonStrugglesProps {
  struggles: CommonStruggle[];
}

export function CommonStruggles({ struggles }: CommonStrugglesProps) {
  if (struggles.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Common Friction Points
          </CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">
            No patterns detected yet. Data will appear as teachers use the system.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group struggles by grade/subject for better visualization
  const groupedByGrade = struggles.reduce((acc, struggle) => {
    const key = `${struggle.grade || "Unknown"}-${struggle.subject || "General"}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(struggle);
    return acc;
  }, {} as Record<string, CommonStruggle[]>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          Common Friction Points
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Anonymized patterns from teacher queries - no individual data shown
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {Object.entries(groupedByGrade).map(([key, groupStruggles]) => {
            const [grade, subject] = key.split("-");
            return (
              <div key={key}>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline">{grade}</Badge>
                  <Badge variant="secondary">{subject}</Badge>
                </div>
                <div className="space-y-3">
                  {groupStruggles.slice(0, 5).map((struggle, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-sm text-foreground line-clamp-2">
                            "{struggle.situation_pattern}..."
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Reported {struggle.occurrence_count} time
                            {struggle.occurrence_count !== 1 ? "s" : ""}
                          </p>
                        </div>
                        {struggle.success_rate !== null && (
                          <div className="flex items-center gap-1 shrink-0">
                            {struggle.success_rate >= 60 ? (
                              <TrendingUp className="w-4 h-4 text-accent" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-destructive" />
                            )}
                            <span
                              className={`text-sm font-medium ${
                                struggle.success_rate >= 60
                                  ? "text-accent"
                                  : "text-destructive"
                              }`}
                            >
                              {struggle.success_rate}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
