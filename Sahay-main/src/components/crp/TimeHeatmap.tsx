import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimePattern } from "@/hooks/useCRPData";
import { Clock } from "lucide-react";

interface TimeHeatmapProps {
  patterns: TimePattern[];
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 6); // 6 AM to 5 PM

export function TimeHeatmap({ patterns }: TimeHeatmapProps) {
  // Create a lookup map for quick access
  const patternMap = new Map<string, number>();
  let maxCount = 0;

  patterns.forEach((p) => {
    const key = `${p.day_of_week}-${p.hour_of_day}`;
    patternMap.set(key, p.intervention_count);
    if (p.intervention_count > maxCount) {
      maxCount = p.intervention_count;
    }
  });

  const getIntensity = (count: number): string => {
    if (count === 0 || maxCount === 0) return "bg-muted/30";
    const ratio = count / maxCount;
    if (ratio > 0.75) return "bg-destructive";
    if (ratio > 0.5) return "bg-orange-500";
    if (ratio > 0.25) return "bg-yellow-500";
    return "bg-accent/50";
  };

  if (patterns.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Time-Based Patterns
          </CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">
            No time patterns detected yet. Data will appear as teachers use the system.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Breakdown Heatmap
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          When teachers need help most - use this to plan targeted support
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="min-w-[500px]">
            {/* Header row with hours */}
            <div className="flex gap-1 mb-2">
              <div className="w-12 shrink-0" />
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="flex-1 text-center text-xs text-muted-foreground"
                >
                  {hour}:00
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="space-y-1">
              {DAYS.map((day, dayIndex) => (
                <div key={day} className="flex gap-1">
                  <div className="w-12 shrink-0 text-xs text-muted-foreground flex items-center">
                    {day}
                  </div>
                  {HOURS.map((hour) => {
                    const count = patternMap.get(`${dayIndex}-${hour}`) || 0;
                    return (
                      <div
                        key={`${day}-${hour}`}
                        className={`flex-1 h-8 rounded ${getIntensity(count)} transition-colors`}
                        title={`${day} ${hour}:00 - ${count} queries`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-end gap-4 mt-4 text-xs text-muted-foreground">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-4 h-4 rounded bg-muted/30" />
                <div className="w-4 h-4 rounded bg-accent/50" />
                <div className="w-4 h-4 rounded bg-yellow-500" />
                <div className="w-4 h-4 rounded bg-orange-500" />
                <div className="w-4 h-4 rounded bg-destructive" />
              </div>
              <span>More</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
