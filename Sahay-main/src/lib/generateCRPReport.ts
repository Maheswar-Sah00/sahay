import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ClusterStats, CommonStruggle, TimePattern } from "@/hooks/useCRPData";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface ReportData {
  clusterStats: ClusterStats[];
  commonStruggles: CommonStruggle[];
  timePatterns: TimePattern[];
}

export function generateCRPReport(data: ReportData): void {
  const { clusterStats, commonStruggles, timePatterns } = data;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // Helper to add new page if needed
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      yPosition = 20;
    }
  };

  // Title
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Cluster Performance Report", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 10;

  // Subtitle with date
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  doc.text(`Generated on ${new Date().toLocaleDateString("en-IN", { 
    year: "numeric", 
    month: "long", 
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })}`, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 5;
  doc.text("Anonymized data - No individual teacher information included", pageWidth / 2, yPosition, { align: "center" });
  doc.setTextColor(0);
  yPosition += 15;

  // ===== EXECUTIVE SUMMARY =====
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Executive Summary", 14, yPosition);
  yPosition += 10;

  // Calculate aggregates
  const totals = clusterStats.reduce(
    (acc, cluster) => ({
      teachers: acc.teachers + cluster.teacher_count,
      interventions: acc.interventions + Number(cluster.total_interventions),
      successful: acc.successful + Number(cluster.successful_interventions),
      failed: acc.failed + Number(cluster.failed_interventions),
      unrated: acc.unrated + Number(cluster.unrated_interventions),
    }),
    { teachers: 0, interventions: 0, successful: 0, failed: 0, unrated: 0 }
  );

  const overallSuccessRate =
    totals.successful + totals.failed > 0
      ? Math.round((totals.successful / (totals.successful + totals.failed)) * 100)
      : 0;

  // Summary table
  autoTable(doc, {
    startY: yPosition,
    head: [["Metric", "Value"]],
    body: [
      ["Total Teachers", totals.teachers.toString()],
      ["Total Clusters", clusterStats.length.toString()],
      ["Total Interventions", totals.interventions.toString()],
      ["Successful Interventions", totals.successful.toString()],
      ["Unsuccessful Interventions", totals.failed.toString()],
      ["Pending Feedback", totals.unrated.toString()],
      ["Overall Success Rate", `${overallSuccessRate}%`],
    ],
    theme: "striped",
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: { 0: { fontStyle: "bold" } },
  });

  yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;

  // ===== CLUSTER BREAKDOWN =====
  if (clusterStats.length > 0) {
    checkPageBreak(50);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Cluster Performance Breakdown", 14, yPosition);
    yPosition += 10;

    const clusterData = clusterStats.map((cluster) => [
      cluster.cluster_name,
      cluster.teacher_count.toString(),
      cluster.total_interventions.toString(),
      cluster.successful_interventions.toString(),
      cluster.failed_interventions.toString(),
      `${cluster.success_rate}%`,
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["Cluster", "Teachers", "Total", "Successful", "Failed", "Success Rate"]],
      body: clusterData,
      theme: "striped",
      headStyles: { fillColor: [59, 130, 246] },
      columnStyles: {
        5: {
          cellWidth: 25,
          halign: "center",
        },
      },
    });

    yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }

  // ===== COMMON FRICTION POINTS =====
  if (commonStruggles.length > 0) {
    checkPageBreak(50);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Common Friction Points", 14, yPosition);
    yPosition += 5;
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100);
    doc.text("Anonymized patterns from teacher queries - useful for targeted training planning", 14, yPosition);
    doc.setTextColor(0);
    yPosition += 8;

    const strugglesData = commonStruggles.slice(0, 15).map((struggle) => [
      struggle.grade || "N/A",
      struggle.subject || "General",
      struggle.situation_pattern.length > 60 
        ? struggle.situation_pattern.substring(0, 60) + "..." 
        : struggle.situation_pattern,
      struggle.occurrence_count.toString(),
      struggle.success_rate !== null ? `${struggle.success_rate}%` : "N/A",
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["Grade", "Subject", "Pattern (Anonymized)", "Count", "Success"]],
      body: strugglesData,
      theme: "striped",
      headStyles: { fillColor: [59, 130, 246] },
      columnStyles: {
        2: { cellWidth: 80 },
        3: { halign: "center" },
        4: { halign: "center" },
      },
      styles: { fontSize: 8 },
    });

    yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }

  // ===== TIME PATTERNS =====
  if (timePatterns.length > 0) {
    checkPageBreak(80);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Peak Support Times", 14, yPosition);
    yPosition += 5;
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100);
    doc.text("When teachers need help most - useful for planning CRP visits", 14, yPosition);
    doc.setTextColor(0);
    yPosition += 8;

    // Sort by count and take top 10
    const topPatterns = [...timePatterns]
      .sort((a, b) => b.intervention_count - a.intervention_count)
      .slice(0, 10);

    const timeData = topPatterns.map((pattern) => [
      DAYS[pattern.day_of_week],
      `${pattern.hour_of_day}:00 - ${pattern.hour_of_day + 1}:00`,
      pattern.intervention_count.toString(),
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["Day", "Time Slot", "Query Count"]],
      body: timeData,
      theme: "striped",
      headStyles: { fillColor: [59, 130, 246] },
      columnStyles: {
        2: { halign: "center" },
      },
    });

    yPosition = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
  }

  // ===== RECOMMENDATIONS =====
  checkPageBreak(60);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Recommendations", 14, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  const recommendations: string[] = [];

  // Generate dynamic recommendations based on data
  if (overallSuccessRate < 60) {
    recommendations.push("• Overall success rate is below 60%. Consider targeted training sessions for common struggles.");
  }
  if (totals.unrated > totals.interventions * 0.3) {
    recommendations.push("• High number of unrated interventions. Encourage teachers to provide feedback for better insights.");
  }
  if (commonStruggles.length > 0) {
    const topStruggle = commonStruggles[0];
    recommendations.push(`• Most common struggle area: ${topStruggle.grade || "Multiple grades"} - ${topStruggle.subject || "General"}. Consider providing resources for this area.`);
  }
  if (timePatterns.length > 0) {
    const peakPattern = [...timePatterns].sort((a, b) => b.intervention_count - a.intervention_count)[0];
    recommendations.push(`• Peak support time: ${DAYS[peakPattern.day_of_week]} at ${peakPattern.hour_of_day}:00. Schedule CRP visits during these windows.`);
  }

  if (recommendations.length === 0) {
    recommendations.push("• Continue monitoring data as more teachers use the system.");
    recommendations.push("• Encourage consistent feedback from teachers to improve insights.");
  }

  recommendations.forEach((rec) => {
    const lines = doc.splitTextToSize(rec, pageWidth - 28);
    lines.forEach((line: string) => {
      checkPageBreak(8);
      doc.text(line, 14, yPosition);
      yPosition += 6;
    });
    yPosition += 2;
  });

  // ===== FOOTER =====
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Page ${i} of ${pageCount} | Classroom Autopilot - CRP Report | Confidential`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  // Save the PDF
  const fileName = `CRP_Report_${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
}
