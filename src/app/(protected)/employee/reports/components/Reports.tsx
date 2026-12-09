"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { useUser } from "@/components/providers/UserContext";
import { buildGenerateReportPayload } from "../api/report-payload";
import { useReportPreview } from "../hooks/useReportPreview";
import { useReportsSummary } from "../hooks/useReportsSummary";
import { getReportAvailabilityMessage } from "../utils/report-availability";
import type { GenerateReportPayload, ModuleKey } from "../types/report-builder";
import PeriodFilterPanel from "./PeriodFilterPanel";
import ReportPreviewTable from "./ReportPreviewTable";
import ReportSummaryPanel from "./ReportSummaryPanel";
import ReportTypeSelector from "./ReportTypeSelector";
import ReportsCards from "./ReportsCard";
import { moduleOptions, weekOptions } from "../types/report-builder";

export default function Reports() {
  const { user } = useUser();

  if (!user) return null;

  return <ReportsContent employeeId={user.employeeId} />;
}

function ReportsContent({ employeeId }: { employeeId: string }) {
  const today = new Date();

  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [summaryYear, setSummaryYear] = useState(selectedYear);
  const [summaryMonth, setSummaryMonth] = useState(selectedMonth);
  const [selectedModule, setSelectedModule] = useState<ModuleKey>("ATTENDANCE");

  const [attendanceCutoff, setAttendanceCutoff] = useState("15");
  const [cashAdvanceWeek, setCashAdvanceWeek] = useState("1");
  const [reimbursementWeek, setReimbursementWeek] = useState("1");
  const [previewPayload, setPreviewPayload] =
    useState<GenerateReportPayload | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const exportInProgress = useRef(false);

  const summaryQuery = useReportsSummary(summaryMonth + 1, summaryYear);
  const previewMutation = useReportPreview();

  const selectedMonthLabel = useMemo(
    () =>
      new Date(selectedYear, selectedMonth).toLocaleDateString("en-US", {
        month: "long",
      }),
    [selectedMonth, selectedYear],
  );

  const selectedModuleMeta = useMemo(
    () =>
      moduleOptions.find((option) => option.value === selectedModule) ??
      moduleOptions[0],
    [selectedModule],
  );

  const selectedWeek =
    selectedModule === "CASH_ADVANCE" ? cashAdvanceWeek : reimbursementWeek;
  const selectedWeekLabel =
    weekOptions.find((week) => week.value === selectedWeek)?.label ?? "Week 1";

  const getPayload = () =>
    buildGenerateReportPayload({
      employeeId,
      selectedModule,
      selectedYear,
      selectedMonth,
      attendanceCutoff,
      cashAdvanceWeek,
      reimbursementWeek,
    });

  const payload = getPayload();
  const isPreviewCurrent =
    previewPayload !== null &&
    JSON.stringify(previewPayload) === JSON.stringify(payload);
  const previewData = previewMutation.data;
  const hasRecords = (previewData?.rows.length ?? 0) > 0;
  const canExport = isPreviewCurrent && hasRecords && !previewMutation.isPending;

  const validateAvailability = () => {
    const message = getReportAvailabilityMessage({
      module: selectedModule,
      year: selectedYear,
      month: selectedMonth,
      cutoff: attendanceCutoff,
      week:
        selectedModule === "CASH_ADVANCE" ? cashAdvanceWeek : reimbursementWeek,
    });

    if (message) {
      toast.warning(message);
      return false;
    }

    return true;
  };

  const handleGenerate = async () => {
    if (!validateAvailability()) return;

    try {
      const preview = await previewMutation.mutateAsync(payload);
      setPreviewPayload(payload);
      toast.success("Report preview generated.");
      return preview;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to generate report preview.",
      );
    }
  };

  const handleExport = async () => {
    if (exportInProgress.current) return;
    if (!isPreviewCurrent || !previewData || !previewPayload || previewMutation.isPending) {
      toast.warning("Generate the report preview before exporting.");
      return;
    }

    if (!hasRecords) {
      toast.warning("No records to export.");
      return;
    }

    exportInProgress.current = true;
    setIsExporting(true);
    try {
      const { exportReportPdf } = await import("../utils/export-report-pdf");
      await exportReportPdf({ preview: previewData, payload: previewPayload, employeeId });
      toast.success("Report exported as PDF.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to export report.",
      );
    } finally {
      exportInProgress.current = false;
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6 lg:space-y-8">
      <ReportsCards
        data={summaryQuery.data}
        isLoading={summaryQuery.isFetching}
        hasError={summaryQuery.isError}
        summaryYear={summaryYear}
        summaryMonth={summaryMonth}
        onSummaryYearChange={setSummaryYear}
        onSummaryMonthChange={setSummaryMonth}
      />

      {/* My Reports */}
      <Card className="space-y-5 p-5 md:p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">My Reports</h2>
          <p className="text-sm text-muted-foreground">
            Select period, choose one report type, then generate.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-4">
            <PeriodFilterPanel
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              selectedModule={selectedModule}
              attendanceCutoff={attendanceCutoff}
              cashAdvanceWeek={cashAdvanceWeek}
              reimbursementWeek={reimbursementWeek}
              weekOptions={weekOptions}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
              onAttendanceCutoffChange={setAttendanceCutoff}
              onCashAdvanceWeekChange={setCashAdvanceWeek}
              onReimbursementWeekChange={setReimbursementWeek}
            />

            <ReportTypeSelector
              moduleOptions={moduleOptions}
              selectedModule={selectedModule}
              onModuleChange={setSelectedModule}
            />
          </div>

          <ReportSummaryPanel
            selectedModule={selectedModule}
            selectedModuleMeta={selectedModuleMeta}
            selectedYear={selectedYear}
            selectedMonthLabel={selectedMonthLabel}
            attendanceCutoff={attendanceCutoff}
            selectedWeekLabel={selectedWeekLabel}
            isGenerating={previewMutation.isPending}
            isExporting={isExporting}
            hasPreview={isPreviewCurrent}
            canExport={canExport}
            onGenerate={handleGenerate}
            onExport={handleExport}
          />
        </div>
      </Card>
      {previewData && isPreviewCurrent && (
        <Card className="space-y-4 p-5 md:p-6">
          <div>
            <h2 className="text-lg font-semibold">Report Preview</h2>
            <p className="text-base text-muted-foreground">
              Here is your generated report. Feel free to export it.
            </p>
          </div>
          <ReportPreviewTable preview={previewData} />
        </Card>
      )}
    </div>
  );
}
