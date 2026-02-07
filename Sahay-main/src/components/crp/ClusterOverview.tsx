import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClusterStats } from "@/hooks/useCRPData";
import { Users, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";

interface ClusterOverviewProps {
  stats: ClusterStats[];
}

export function ClusterOverview({ stats }: ClusterOverviewProps) {
  // Aggregate totals across all clusters
  const totals = stats.reduce(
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

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teachers in Cluster</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.teachers}</div>
            <p className="text-xs text-muted-foreground">
              Across {stats.length} cluster{stats.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.interventions}</div>
            <p className="text-xs text-muted-foreground">
              Help requests from teachers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{overallSuccessRate}%</div>
            <p className="text-xs text-muted-foreground">
              Interventions marked as worked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{totals.failed}</div>
            <p className="text-xs text-muted-foreground">
              Interventions that didn't work
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cluster Breakdown */}
      {stats.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Cluster Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.map((cluster) => (
                <div
                  key={cluster.cluster_id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                >
                  <div>
                    <h4 className="font-medium">{cluster.cluster_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {cluster.teacher_count} teachers • {cluster.total_interventions} queries
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-lg font-semibold ${
                        cluster.success_rate >= 70
                          ? "text-accent"
                          : cluster.success_rate >= 50
                          ? "text-yellow-500"
                          : "text-destructive"
                      }`}
                    >
                      {cluster.success_rate}%
                    </span>
                    <p className="text-xs text-muted-foreground">success rate</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {stats.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No clusters assigned</h3>
            <p className="text-muted-foreground">
              You don't have any clusters assigned yet. Contact your administrator.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
