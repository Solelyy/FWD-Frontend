"use client";
import SearchBar from "@/components/shared/SearchBar";
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/util/utils";

type ReportsTableWrapperProps = {
  title: string;
  description: string;
  table: React.ReactNode;
  selectedPeriodLabel?: string;
  showMonthYear?: boolean;
  isAttendance?: boolean;
  isCashAdvance?: boolean;
  isReimbursement?: boolean;
  selectedYear?: number;
  selectedMonth?: number;
  onYearChange?: (year: number) => void;
  onMonthChange?: (month: number) => void;
  attendanceCutoff?: "15" | "30";
  onAttendanceCutoffChange?: (cutoff: "15" | "30") => void;
  cashAdvanceWeek?: "week-1" | "week-2" | "week-3" | "week-4";
  onCashAdvanceWeekChange?: (
    week: "week-1" | "week-2" | "week-3" | "week-4",
  ) => void;
  reimbursementWeek?: "week-1" | "week-2" | "week-3" | "week-4";
  onReimbursementWeekChange?: (
    week: "week-1" | "week-2" | "week-3" | "week-4",
  ) => void;
  searchTerm?: string;
  onSearchTermChange?: (searchTerm: string) => void;
  isLoading?: boolean;
  isFetching?: boolean;
};

export default function ReportsTableWrapper({
  title,
  description,
  table,
  selectedPeriodLabel,
  showMonthYear = false,
  isAttendance = false,
  isCashAdvance = false,
  isReimbursement = false,
  selectedYear,
  selectedMonth,
  onYearChange,
  onMonthChange,
  attendanceCutoff = "15",
  onAttendanceCutoffChange,
  cashAdvanceWeek = "week-1",
  onCashAdvanceWeekChange,
  reimbursementWeek = "week-1",
  onReimbursementWeekChange,
  searchTerm = "",
  onSearchTermChange,
  isLoading = false,
  isFetching = false,
}: ReportsTableWrapperProps) {
  const isBusy = isLoading || isFetching;

  return (
    <Card className="gap-0 overflow-hidden border-border/80">
      <CardHeader className="gap-3 border-b pb-5">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-lg md:text-xl">{title}</CardTitle>
        </div>
        <div className="flex flex-col gap-5">
          <CardDescription className="md:text-base">
            {description}
          </CardDescription>
          <div className="flex flex-col gap-4 rounded-lg border border-border/60 p-3 md:flex-row md:items-center md:justify-between">
            <div className="grid min-w-0 flex-1 gap-2 sm:flex sm:flex-wrap">
              {showMonthYear &&
                selectedYear !== undefined &&
                selectedMonth !== undefined &&
                onYearChange &&
                onMonthChange && (
                  <MonthYearPicker
                    year={selectedYear}
                    month={selectedMonth}
                    onYearChange={onYearChange}
                    onMonthChange={onMonthChange}
                  />
                )}

              {isAttendance && (
                <div className="min-w-0 sm:min-w-36">
                  <Select
                    value={attendanceCutoff}
                    onValueChange={(value) =>
                      onAttendanceCutoffChange?.(value === "30" ? "30" : "15")
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Cutoff" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15th cutoff</SelectItem>
                      <SelectItem value="30">30th cutoff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {isCashAdvance && (
                <div className="min-w-0 sm:min-w-36">
                  <Select
                    value={cashAdvanceWeek}
                    onValueChange={(value) => {
                      const nextWeek =
                        value === "week-2" ||
                        value === "week-3" ||
                        value === "week-4"
                          ? value
                          : "week-1";

                      onCashAdvanceWeekChange?.(nextWeek);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Week" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week-1">Week 1</SelectItem>
                      <SelectItem value="week-2">Week 2</SelectItem>
                      <SelectItem value="week-3">Week 3</SelectItem>
                      <SelectItem value="week-4">Week 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {isReimbursement && (
                <div className="min-w-0 sm:min-w-36">
                  <Select
                    value={reimbursementWeek}
                    onValueChange={(value) => {
                      const nextWeek =
                        value === "week-2" ||
                        value === "week-3" ||
                        value === "week-4"
                          ? value
                          : "week-1";

                      onReimbursementWeekChange?.(nextWeek);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Week" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week-1">Week 1</SelectItem>
                      <SelectItem value="week-2">Week 2</SelectItem>
                      <SelectItem value="week-3">Week 3</SelectItem>
                      <SelectItem value="week-4">Week 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="w-full md:w-auto md:shrink-0">
              <SearchBar
                value={searchTerm}
                onChange={onSearchTermChange ?? (() => undefined)}
              />
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 pt-5">
        <div className="flex min-h-4 items-center gap-2 text-xs text-muted-foreground">
          {selectedPeriodLabel && <span>{selectedPeriodLabel}</span>}
          {/* Separate from the date; keep the live region mounted while idle. */}
          <span
            role="status"
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5",
              !isBusy && "opacity-0",
            )}
          >
            {isBusy && (
              <>
                <LoaderCircleIcon
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
                {isLoading ? "Loading…" : "Updating…"}
              </>
            )}
          </span>
        </div>
        {table}
      </CardContent>
    </Card>
  );
}
