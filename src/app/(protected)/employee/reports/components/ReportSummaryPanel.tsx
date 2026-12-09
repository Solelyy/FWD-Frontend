import { Download, Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ModuleKey, ModuleOption } from "../types/report-builder";

type ReportSummaryPanelProps = {
  selectedModule: ModuleKey;
  selectedModuleMeta: ModuleOption;
  selectedYear: number;
  selectedMonthLabel: string;
  attendanceCutoff: string;
  selectedWeekLabel: string;
  isGenerating?: boolean;
  isExporting?: boolean;
  hasPreview: boolean;
  canExport?: boolean;
  onGenerate: () => void;
  onExport: () => void;
};

export default function ReportSummaryPanel({
  selectedModule,
  selectedModuleMeta,
  selectedYear,
  selectedMonthLabel,
  attendanceCutoff,
  selectedWeekLabel,
  isGenerating = false,
  isExporting = false,
  hasPreview,
  canExport = hasPreview,
  onGenerate,
  onExport,
}: ReportSummaryPanelProps) {
  return (
    <div className="rounded-lg border bg-muted/20 p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Summary
      </p>

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Report</span>
          <span className="font-medium text-right">
            {selectedModuleMeta.label}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Period</span>
          <span className="font-medium text-right">
            {selectedMonthLabel} {selectedYear}
          </span>
        </div>

        {selectedModule === "ATTENDANCE" && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Cutoff</span>
            <span className="font-medium">{attendanceCutoff}th</span>
          </div>
        )}

        {(selectedModule === "CASH_ADVANCE" ||
          selectedModule === "REIMBURSEMENT") && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Week</span>
            <span className="font-medium">{selectedWeekLabel}</span>
          </div>
        )}

        {/* {selectedModule === "LEAVE" && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Coverage</span>
            <span className="font-medium">Whole Year</span>
          </div>
        )} */}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <Button
          className="w-full"
          disabled={isGenerating || isExporting}
          onClick={onGenerate}
        >
          <Eye className="mr-2 h-4 w-4" />
          {isGenerating ? "Generating..." : "Generate Report"}
        </Button>

        <Button
          variant="outline"
          disabled={isGenerating || isExporting || !canExport}
          className="w-full"
          onClick={onExport}
        >
          <Download className="mr-2 h-4 w-4" aria-hidden="true" />
          {isExporting ? "Preparing PDF..." : "Export PDF"}
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          {isExporting ? "Preparing PDF download" : ""}
        </span>
        {!hasPreview && (
          <p className="mt-2 text-xs text-muted-foreground mx-auto">
            Generate a preview before exporting.
          </p>
        )}
        {hasPreview && !canExport && (
          <p className="mt-2 text-xs text-muted-foreground mx-auto">
            No records to export.
          </p>
        )}
      </div>
    </div>
  );
}
